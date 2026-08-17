# Build stage: SDK compiles and publishes the app.
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Blog.Api.csproj ./
RUN dotnet restore Blog.Api.csproj

COPY . ./
RUN dotnet publish Blog.Api.csproj -c Release -o /app/publish --no-restore

# Runtime stage: smaller image, no compiler.
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "Blog.Api.dll"]
