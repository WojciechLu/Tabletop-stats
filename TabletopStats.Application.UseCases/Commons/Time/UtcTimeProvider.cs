namespace TabletopStats.Application.UseCases.Commons.Time;

/// <summary>
/// Single time provider for the backend. It is the only source of "now"
/// and creates/converts dates and date-times in UTC.
/// </summary>
public sealed class UtcTimeProvider : TimeProvider
{
    private readonly TimeZoneInfo _localTimeZone;

    public UtcTimeProvider(TimeZoneInfo? localTimeZone = null)
    {
        _localTimeZone = localTimeZone ?? TimeZoneInfo.Local;
    }

    public override TimeZoneInfo LocalTimeZone => _localTimeZone;

    public override DateTimeOffset GetUtcNow() => DateTimeOffset.UtcNow;

    /// <summary>
    /// Current UTC time as <see cref="DateTime"/> with <see cref="DateTimeKind.Utc"/>.
    /// </summary>
    public DateTime NowUtc() => new(GetUtcNow().UtcTicks, DateTimeKind.Utc);

    /// <summary>
    /// Current UTC date.
    /// </summary>
    public DateOnly TodayUtc() => DateOnly.FromDateTime(NowUtc());

    /// <summary>
    /// Creates a new UTC <see cref="DateTime"/> from the given components.
    /// </summary>
    public DateTime NewUtcDateTime(int year, int month, int day, int hour, int minute, int second)
        => new(year, month, day, hour, minute, second, DateTimeKind.Utc);

    /// <summary>
    /// Creates a new UTC <see cref="DateTime"/> from date and time components.
    /// </summary>
    public DateTime NewUtcDateTime(DateOnly date, TimeOnly time)
        => new(date.Year, date.Month, date.Day, time.Hour, time.Minute, time.Second, DateTimeKind.Utc);

    /// <summary>
    /// Normalizes any <see cref="DateTime"/> to UTC:
    /// <see cref="DateTimeKind.Utc"/> is returned as-is,
    /// <see cref="DateTimeKind.Local"/> is converted using <see cref="LocalTimeZone"/>,
    /// <see cref="DateTimeKind.Unspecified"/> is treated as UTC.
    /// </summary>
    public DateTime ToUtc(DateTime value) => value.Kind switch
    {
        DateTimeKind.Utc => value,
        DateTimeKind.Local => new DateTimeOffset(
            DateTime.SpecifyKind(value, DateTimeKind.Unspecified),
            _localTimeZone.GetUtcOffset(value)).UtcDateTime,
        _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
    };

    /// <summary>
    /// Normalizes any <see cref="DateTimeOffset"/> to UTC.
    /// </summary>
    public DateTimeOffset ToUtc(DateTimeOffset value) => value.ToUniversalTime();
}
