# =========================
# BASE
# =========================
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base

USER $APP_UID

WORKDIR /app

EXPOSE 8080


# =========================
# BUILD
# =========================
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build

ARG BUILD_CONFIGURATION=Release

WORKDIR /src

COPY ["TabletopStats.UI.Net/TabletopStats.UI.Net.csproj", "TabletopStats.UI.Net/"]
COPY ["TabletopStats.Application.UseCases/TabletopStats.Application.UseCases.csproj", "TabletopStats.Application.UseCases/"]
COPY ["TabletopStats.Application.Dto/TabletopStats.Application.Dto.csproj", "TabletopStats.Application.Dto/"]
COPY ["TabletopStats.Application.Interface/TabletopStats.Application.Interface.csproj", "TabletopStats.Application.Interface/"]
COPY ["TabletopStats.Domain/TabletopStats.Domain.csproj", "TabletopStats.Domain/"]
COPY ["TabletopStats.Infrastructure/TabletopStats.Infrastructure.csproj", "TabletopStats.Infrastructure/"]

RUN dotnet restore "TabletopStats.UI.Net/TabletopStats.UI.Net.csproj"

COPY . .

WORKDIR /src/TabletopStats.UI.Net

RUN dotnet publish "TabletopStats.UI.Net.csproj" \
    -c $BUILD_CONFIGURATION \
    -o /app/publish \
    /p:UseAppHost=false


# =========================
# FINAL
# =========================
FROM base AS final

WORKDIR /app

COPY --from=build /app/publish .

ENTRYPOINT ["dotnet", "TabletopStats.UI.Net.dll"]