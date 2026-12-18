-- CreateTable
CREATE TABLE "ForecastLocation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "fetchedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DailyForecast" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "locationId" INTEGER NOT NULL,
    "date" TEXT NOT NULL,
    "temperature2mMax" REAL,
    "temperature2mMin" REAL,
    "snowfallSum" REAL,
    "rainSum" REAL,
    "sunshineDuration" REAL,
    "windSpeed10mMax" REAL,
    "windGusts10mMax" REAL,
    CONSTRAINT "DailyForecast_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "ForecastLocation" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ForecastLocation_latitude_longitude_key" ON "ForecastLocation"("latitude", "longitude");

-- CreateIndex
CREATE UNIQUE INDEX "DailyForecast_locationId_date_key" ON "DailyForecast"("locationId", "date");