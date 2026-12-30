# Plan: RabbitMQ w TabletopStats + nowe features

## Zakres

Cztery features w rdzeniu + jeden opcjonalny:

1. **Event backbone** — outbox + `SessionLogged` + projekcja statystyk + osiągnięcia.
2. **Bot Discord** — drugi punkt wejścia (komendy przez HTTP) + powiadomienia przez RabbitMQ.
3. **Zaplanowane sesje + kalendarz + przypomnienia**.
4. **Eksport CSV w tle** (work queue / competing consumers).
5. *(opcjonalnie)* **Google Calendar — synchronizacja outbound**.

Założenia:

- Bot na start tylko czyta/powiadamia (bez tworzenia sesji przez modal).
- Google Calendar dopiero po zbudowaniu rdzenia.
- RabbitMQ 4 z management UI przez Dockera.
- Obecny stan repo (wiele zmodyfikowanych plików) zostaje zacommitowany jako baseline przed startem.

---

## 0. Architektura docelowa

```
UI.React ──HTTP──> UI.Net (API) ──write──> SQL Server
                                             │
                                      Outbox tabela
                                             │ poll
                                   TabletopStats.Worker
                                   ├─ OutboxPublisher
                                   ├─ stats-projector      (konsument)
                                   ├─ achievements         (konsument)
                                   ├─ reminder dispatcher  (timer DB → outbox)
                                   ├─ report-jobs          (konsument)
                                   └─ calendar-sync        (konsument, opcjonalnie)
                                             │
                                      RabbitMQ (tabletop.events)
                                             │
TabletopStats.Bot.Discord ──HTTP──> UI.Net   │
        └────────────── konsument discord-notifier <┘
```

### Nowe projekty

| Projekt | Rola |
|---|---|
| `TabletopStats.Contracts` | Rekordy zdarzeń (integration events) współdzielone przez API, Worker i Bota. Zero referencji do EF/RabbitMQ. |
| `TabletopStats.Worker` | `Microsoft.NET.Sdk.Worker`: outbox publisher, wszyscy konsumenci, dispatcher przypomnień. |
| `TabletopStats.Bot.Discord` | Worker z Discord.Net: slash commands → HTTP API, konsument `discord-notifier`. |
| `tests/TabletopStats.IntegrationTests` | Testcontainers (RabbitMQ + SQL Server) na kluczowe ścieżki. |

Pakiety: `RabbitMQ.Client` 7.x (async `IChannel`), `Discord.Net`, `Testcontainers.RabbitMq`, `Testcontainers.MsSql`, `@fullcalendar/react` (+ daygrid/timegrid), opcjonalnie `Google.Apis.Calendar.v3`.

**Dlaczego osobny Worker od początku:** od razu da się pokazać competing consumers (2 instancje), skalowanie konsumentów niezależnie od API i to, że API tylko produkuje zdarzenia. Alternatywnie można konsumentów hostować w `UI.Net`, ale wtedy tracisz część ćwiczeń.

---

## 1. Topologia i konwencje RabbitMQ

| Element | Szczegóły |
|---|---|
| Exchange | `tabletop.events` — `topic`, durable |
| Kolejki główne (durable, `x-dead-letter-exchange` = `tabletop.dlx`) | `stats-projector` ← `session.logged`<br>`achievements` ← `session.logged`<br>`discord-notifier` ← `achievement.unlocked`, `session.reminder.due` (opcjonalnie `session.logged`)<br>`report-jobs` ← `report.requested`<br>`calendar-sync` *(opcja)* ← `session.planned`, `session.rescheduled`, `session.cancelled`, `session.completed` |
| Retry | Dla każdej kolejki `<queue>.retry` z TTL (np. 15 s) i DLX na default exchange z routing key = nazwa kolejki głównej; licznik prób w nagłówku `x-retry-count` |
| DLQ | `tabletop.dlx` → `tabletop.dlq` (wspólna, komunikat zachowuje routing key i nagłówki) |
| Konwencje wiadomości | JSON, `DeliveryMode = Persistent`, `MessageId` = `EventId` (GUID), `CorrelationId`, nagłówek `type` + wersja w kontrakcie, czasy UTC |
| Semantyka | at-least-once → konsumenci **muszą** być idempotentni (tabela inbox / unikalne klucze) |

Topologia deklarowana w jednym miejscu (`RabbitMqTopologyInitializer`) przy starcie — inaczej przy zmianie argumentów kolejki dostaniesz `PRECONDITION_FAILED`.

---

## Etap 0 — Przygotowanie (0,5–1 dzień)

- [x] Zacommitować obecne zmiany (modified/untracked) jako baseline.
- [ ] `docker-compose.yml`: `rabbitmq:4-management` (5672, 15672) + opcjonalnie SQL Server w kontenerze. Domyślne dev-credentiale tylko lokalnie.
- [ ] Nowy projekt `TabletopStats.Contracts` + referencje.
- [ ] Dane RabbitMQ w user-secrets dla `UI.Net`, `Worker`, `Bot`; sekcja `RabbitMq` w appsettings (Host, Port, User, Password, VHost, Prefetch, RetryCount, PollInterval).
- [ ] `docker compose up`, wejście w management UI, ręczne utworzenie testowej kolejki/exchange, publish z UI.

**Czego się nauczysz:** exchange typy (`direct`/`topic`/`fanout`), binding, durable vs transient, management UI.

---

## Etap 1 — Outbox + `SessionLogged` + projekcja statystyk (fundament, 3–5 dni)

Cel: zapis sesji niezawodnie emituje zdarzenie, które asynchronicznie aktualizuje podsumowanie statystyk.

### Model danych (migracja EF)

- `OutboxMessage`: `Id` (PK), `Type`, `Payload` (json), `OccurredOnUtc`, `ProcessedOnUtc?`, `Attempts`, `NextAttemptOnUtc?`, `Error?`.
- `InboxMessage`: `(Consumer, MessageId)` PK, `ProcessedOnUtc` — wspólna tabela idempotencji.
- `PlayerStats`: `PersonId` PK, `SessionsPlayed`, `SessionsAsGm`, `TotalMinutesPlayed`, `TotalMinutesAsGm`, `UpdatedOnUtc`.

### Kod

1. **Kontrakt** `SessionLogged` w `Contracts`: `EventId`, `SessionId`, `SessionName`, `RpgSystemId`, `GameMasterId?`, `PlayerIds[]`, `StartUtc`, `EndUtc`, `CampaignId?`, `AdventureId?`, `OccurredOnUtc`.
2. **Transakcja + outbox** — obecnie `SessionLogRepository.InsertAsync` robi własny `SaveChangesAsync`, więc:
   - dodać do `IUnitOfWork` `BeginTransactionAsync()` i `SaveChangesAsync()` (implementacja przez `RpgContext.Database.BeginTransactionAsync`),
   - w `CreateSessionLogHandler`: transakcja → insert sesji → insert `OutboxMessage` → `SaveChanges` → commit. Minimalna zmiana, inne repozytoria zostają jak są.
3. **Messaging w `Infrastructure/Messaging`**:
   - `RabbitMqConnection` (singleton, `IConnection` z automatycznym recovery),
   - `RabbitMqPublisher` (publisher confirms, własny `IChannel`, serializacja publiku),
   - `RabbitMqTopologyInitializer` (hosted service),
   - `OutboxPublisherService` (Worker): poll co ~5 s, pobranie partii z `UPDLOCK/READPAST`, publish, oznaczenie `ProcessedOnUtc`; błąd → `Attempts++`, backoff, po limicie `Error` + alert.
4. **Baza konsumenta**: `RabbitMqConsumerService<TMessage, THandler>` — prefetch, manual ack dopiero po sukcesie handlera, deserializacja, sprawdzenie `InboxMessage`, wyjątek → retry queue / po `MaxRetries` → DLQ, obsługa graceful shutdown. Handler rozwiązywany w scope per wiadomość (`IServiceScopeFactory`).
5. **Handler `ProjectSessionToStatsHandler`** w `Application.UseCases/Messaging` (przez nowy interfejs repozytorium): w jednej transakcji inbox check → upsert `PlayerStats` (gracze + GM) → inbox insert → commit.
6. **API + UI**: `GetPlayerSummaryQuery` → `GET api/stats/summary/{personId}`; na `StatsPage` kafelki „Sesje / Godziny / Jako GM” z TanStack Query. Inwalidacja po tworzeniu sesji.

### Weryfikacja / testy

- [ ] Sesja → wiersz w outbox → opublikowana → stats zaktualizowane.
- [ ] Wyłączony RabbitMQ → outbox rośnie → po włączeniu wszystko wychodzi.
- [ ] Wyłączony Worker → wiadomości leżą w kolejce → po włączeniu przetworzone.
- [ ] Dwa razy ta sama wiadomość (ręczny publish z management UI) → statystyki policzone raz.
- [ ] Wymuś wyjątek w handlerze → retry → DLQ; sztuczne opóźnienie > TTL → DLQ.
- [ ] Test integracyjny Testcontainers: happy path, duplikat, DLQ.
- [ ] Restart brokera w trakcie → brak utraty wiadomości.

**Nauka:** outbox, publisher confirms, manual ack, prefetch, idempotencja, retry/TTL/DLX, DLQ, problem dual-write.

---

## Etap 2 — Osiągnięcia + bot Discord (4–6 dni)

### Osiągnięcia (fan-out)

- Encja `UnlockedAchievement`: `Id`, `PersonId`, `Code`, `UnlockedOnUtc`, unikalny indeks `(PersonId, Code)`.
- Reguły w kodzie konsumenta `achievements`: `first-session`, `ten-sessions`, `gm-five`, `three-systems`.
- Handler `EvaluateAchievementsHandler`: na `session.logged` sprawdza reguły; nowe odznaki zapisuje **razem z wpisem do outbox** `AchievementUnlocked` w jednej transakcji (ten sam wzorzec co w API, tylko w Workerze).
- API: `GET api/account/{personId}/achievements`; UI: proste odznaki przy liście graczy lub na stronie statystyk.

### Bot Discord

- **Linkowanie kont**: tabela `DiscordLinkCode` (Code, PersonId, ExpiresOnUtc, UsedOnUtc) + `Person.DiscordUserId` (nullable, unikalny). UI: przycisk „Połącz Discorda” generuje kod; na Discordzie `/link KOD` → bot woła HTTP API → mapowanie. Tymczasowe, dopóki nie ma prawdziwego auth.
- **Komendy** (HTTP do API, odpowiedzi przez `DeferAsync` + follow-up, bo limit 3 s):
  - `/stats` — podsumowanie z Etapu 1,
  - `/achievements`,
  - `/link <kod>`, `/whoami`.
  - *(stretch)* `/session log` — modal → `POST api/sessionLog/CreateSessionLog`.
- **Konsument `discord-notifier`**:
  - `achievement.unlocked` → DM do powiązanego użytkownika (`DiscordSocketClient.GetUser`/REST create DM),
  - później `session.reminder.due` → DM do GM + graczy (bot rozwiązuje `PersonId` na `DiscordUserId` przez API, bo nie ma dostępu do bazy),
  - błąd dostarczenia (zablokowane DM) → retry → DLQ.
- **Idempotencja po stronie bota**: mały `BotDbContext` (SQLite) z tabelą inbox albo świadoma decyzja, że duplikat DM jest akceptowalny.

### Weryfikacja

- [ ] Dwa `session.logged` → achievement unlock raz, DM jeden.
- [ ] Bot wyłączony → `achievement.unlocked` czeka w kolejce → po starcie DM.
- [ ] Dwie instancje bota na jednej kolejce → wiadomości rozdzielone (competing consumers).
- [ ] `/stats` działa, gdy RabbitMQ leży (komendy idą HTTP, nie kolejką).
- [ ] Restart bota w trakcie przetwarzania → brak utraty (manual ack).

**Nauka:** fan-out, wiele kolejek na ten sam event, drugi proces, lifecycle bota, idempotencja, korelacja logów z `MessageId`.

---

## Etap 3 — Zaplanowane sesje, kalendarz, przypomnienia (5–7 dni)

### Model danych

- `PlannedSession`: `Id`, `Title`, `Description`, `CampaignId?`, `AdventureId?`, `RpgSystemId`, `GameMasterId`, `StartUtc`, `EndUtc`, `Status` (`Planned`/`Completed`/`Cancelled`), `CompletedSessionId?`, `CreatedOnUtc`, `UpdatedOnUtc`, `RowVersion` (optymistyczna współbieżność).
- `PlannedSessionPlayer` (`PlannedSessionId`, `PersonId`).
- `ScheduledReminder`: `Id`, `PlannedSessionId`, `OffsetMinutes` (np. 1440 i 60), `DueOnUtc`, `Status` (`Pending`/`Queued`/`Cancelled`), `CreatedOnUtc`.
- Nowe kontrakty: `SessionPlanned`, `SessionRescheduled`, `SessionCancelled`, `SessionCompleted`, `SessionReminderDue`.

### Use cases + API (`PlannedSessionController`)

- `POST api/plannedSession` → create (walidacja czasu, systemu, graczy); w transakcji: `PlannedSession` + reminder'y + outbox `session.planned`.
- `PUT api/plannedSession/{id}` → reschedule: update, anuluj stare `Pending` remindery, utwórz nowe, outbox `session.rescheduled`.
- `DELETE api/plannedSession/{id}` → anulowanie + anulowanie reminderów + outbox `session.cancelled`.
- `POST api/plannedSession/{id}/complete` → w transakcji: utwórz `SessionLog` (z ewentualną korektą czasów), ustaw `Completed` + `CompletedSessionId`, anuluj remindery, outbox `session.completed` **oraz** `session.logged` → dalej automatycznie leci stats i achievements.
- `GET api/plannedSession?from=&to=` → dane do kalendarza (planned + opcjonalnie logged).

### Przypomnienia (Worker)

- `ReminderDispatcherService`: co ~30 s wybiera `Pending` z `DueOnUtc <= now` (`UPDLOCK/READPAST`), w transakcji oznacza `Queued` i dodaje do outbox `session.reminder.due`; outbox publisher wysyła. Dzięki temu wysyłka jest niezawodna, a przy reschedule/cancel anulujesz tylko `Pending`.
- Event zawiera `PlannedSessionId`, `ReminderId`, `RecipientPersonIds`, `StartUtc`, `Title`.
- Notatka: RabbitMQ nie jest schedulerem; TTL/delayed plugin odpuszczone świadomie.

### UI (React)

- Route `/calendar` (TanStack Router) + link w `__root.tsx`.
- Widok miesiąca/tygodnia (FullCalendar) z rozróżnieniem planned/logged; pobieranie po zakresie dat, invalidacja query po mutacjach.
- Formularz „Zaplanuj sesję” (reużycie istniejących selectów kampanii/przygody/systemu/graczy; czas lokalny → UTC przez istniejące `utils/time`).
- Modal szczegółów: edytuj/przełóż, anuluj, **„Oznacz jako rozegraną”** (prefill istniejącego formularza sesji → `complete`).

### Weryfikacja

- [ ] Zaplanuj → event w outbox → kalendarz; przełóż → stare remindery anulowane, nowe utworzone; anuluj → brak przypomnienia.
- [ ] Reminder o czasie → `session.reminder.due` → bot DM do powiązanych osób.
- [ ] Complete → `SessionLogged` → statystyki + osiągnięcia (cały łańcuch end-to-end).
- [ ] Wyłączony Worker w porze przypomnienia → po starcie nadal wyśle (dopóki `Pending`).
- [ ] Strefy czasowe: sesja o 20:00 lokalnie zapisana jako UTC i poprawnie widoczna w kalendarzu/na Discordzie.

**Nauka:** zdarzenia cyklu życia, kompensacja (anulowanie reminderów), kolejność zdarzeń (reschedule vs cancel — użyj `UpdatedOnUtc`/wersji w evencie i ignoruj starsze), scheduler vs broker.

---

## Etap 4 — Eksport CSV w tle (work queue, 2–3 dni)

- Encja `ReportJob`: `Id`, `PersonId`, `Type`, `Format`, `Status` (`Pending`/`Processing`/`Completed`/`Failed`), `RequestedOnUtc`, `StartedOnUtc?`, `CompletedOnUtc?`, `ResultContent` (`varbinary(max)` — na start wystarczy, potem blob storage), `Error?`.
- `POST api/reports/session-logs` → tworzy job + outbox `ReportRequested` → kolejka `report-jobs`.
- `GET api/reports/{id}` → status; `GET api/reports/{id}/download` → CSV gdy `Completed`.
- Konsument w Workerze: ustawia `Processing`, buduje CSV (sesje gracza), zapisuje wynik, ustawia `Completed`; wyjątek → retry → DLQ + `Failed`. Idempotencja: jeśli już `Completed`, ponownie ack bez pracy.
- Demonstracja competing consumers: uruchom 2 instancje Workera (lub 2 procesy konsumenta) z `prefetch=1`; dodaj sztuczne opóźnienie w eksporcie, żeby było widać rozdzielenie zadań.
- UI: przycisk „Eksportuj CSV” w footerze `StatsPage`; mutacja tworzy job, TanStack Query odpytuje status co 1–2 s aż do stanu końcowego, potem link do pobrania.

**Nauka:** work queue vs pub/sub, competing consumers, prefetch, długie zadania, wzorzec job + polling, obsługa częściowych porażek, DLQ.

---

## Etap 5 (opcjonalny) — Google Calendar outbound (5–8 dni)

- Encje: `GoogleCalendarConnection` (`PersonId`, zaszyfrowany refresh token przez DataProtection, `CalendarId`), `CalendarEventMapping` (`PlannedSessionId`, `ExternalEventId`, `ETag`, `LastSyncedOnUtc`, `SyncState`).
- OAuth: endpointy `GET api/calendar/google/connect` + callback; client id/secret w user-secrets; konto testowe w Google Cloud Console; scope `calendar.events`; osobny kalendarz „Tabletop Stats”.
- Konsument `calendar-sync` na eventach `session.planned/rescheduled/cancelled/completed`: create/patch/delete wydarzenia, zapis mapowania; idempotencja po mapowaniu; 429/5xx → retry/backoff (retry queue) → DLQ; obsługa odwołanego tokenu (status `NeedsReauth`).
- UI: „Połącz z Google Calendar”, status synchronizacji na kalendarzu.
- Inbound (Google → app): świadomie później — najpierw polling z `syncToken`, dopiero potem webhook push (publiczny HTTPS, odnawianie kanałów); polityka konfliktów: aplikacja źródłem prawdy, last-write-wins po `updated`.

---

## Kolejność i szacunki

| Etap | Feature | Główne pojęcia RabbitMQ | Czas |
|---|---|---|---|
| 0 | Fundamenty, docker-compose | exchange, queue, binding, UI | 0,5–1 d |
| 1 | Outbox + stats | confirms, ack, prefetch, idempotencja, retry/DLQ, outbox | 3–5 d |
| 2 | Osiągnięcia + bot | fan-out, drugi proces, competing consumers | 4–6 d |
| 3 | Planowanie + kalendarz + przypomnienia | cykl życia, kompensacja, kolejność, scheduler vs broker | 5–7 d |
| 4 | Eksport CSV | work queue, competing consumers, job status | 2–3 d |
| 5 | Google Calendar *(opcja)* | integracja zewnętrzna, backoff, idempotencja | 5–8 d |

Rdzeń (0–4) to ok. 3–4 tygodnie pracy po godzinach. Testy integracyjne pisz na bieżąco w etapach 1 i 4, nie na końcu.

---

## Pułapki, które warto mieć z tyłu głowy

- **Dual-write**: nigdy nie publikuj z handlera po `SaveChanges`; zawsze outbox w tej samej transakcji.
- **At-least-once**: RabbitMQ może dostarczyć wiadomość dwa razy — inbox/unikalne indeksy obowiązkowo.
- **`DbContext` w `BackgroundService`**: twórz scope per poll / per wiadomość; nie wstrzykuj scoped do singletona.
- **Kanały RabbitMQ.Client v7 nie są thread-safe do współdzielonego publikowania** — osobny kanał dla publishera (serializowany) i dla każdego konsumenta.
- **Zmiana argumentów kolejki** = `PRECONDITION_FAILED`; trzymaj deklaracje w jednym miejscu.
- **Kolejność**: RabbitMQ nie gwarantuje kolejności między kolejkami; przy reschedule/cancel dodaj wersję/`UpdatedOnUtc` i ignoruj nieaktualne zdarzenia.
- **Rozmiar wiadomości**: w eventach tylko ID i niezbędne dane, nie całe agregaty.
- **Sekrety**: tokeny RabbitMQ/Discord/Google w user-secrets/env, nie w repo.
- **Brak auth**: linkowanie Discord → Person jest tymczasowe; zaplanuj powrót do tematu przy wprowadzaniu prawdziwego uwierzytelniania.
