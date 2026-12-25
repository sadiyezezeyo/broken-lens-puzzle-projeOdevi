FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src

COPY src/CameraPuzzle.Domain/CameraPuzzle.Domain.csproj src/CameraPuzzle.Domain/
COPY src/CameraPuzzle.Application/CameraPuzzle.Application.csproj src/CameraPuzzle.Application/
COPY src/CameraPuzzle.Infrastructure/CameraPuzzle.Infrastructure.csproj src/CameraPuzzle.Infrastructure/
COPY src/CameraPuzzle.API/CameraPuzzle.API.csproj src/CameraPuzzle.API/
RUN dotnet restore src/CameraPuzzle.API/CameraPuzzle.API.csproj

COPY . .
WORKDIR /src/src/CameraPuzzle.API
RUN dotnet publish -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "CameraPuzzle.API.dll"]
