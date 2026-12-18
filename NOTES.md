## 1. Create a repo with described Stack, set main rules, add dependencies etc.

## 2. MVP - Understand the business perspective. My questions and concerns.

1. Who uses the app? Do we need authentication or different user roles?
2. What data does the external API provide, and what data do we need?
3. Should we focus on daily or hourly weather data?
4. "Next 7 days" means that we calculate one score for the next 7d or we calculate each day in the next 7d?
5. Do we have a limited set of cities, or should users be able to request any city (subject to external API limitations)?
6. What is the simplest way to retrieve weather parameters for the next 7 days?
7. How should the score work? Which parameters should contribute to it?
8. Should users request all four activities every time, or be able to select specific ones?
9. What happens when the date changes? Should we fetch only the missing day or retrieve all 7 days again and replace the old data?
10. Which API operations should we expose?
11. How should we store the data, and which storage solution should we use?
12. What weather conditions are considered ideal or unsuitable for skiing, surfing, outdoor sightseeing and indoor sightseeing?
13. What if some of the parameters will be missing, how we should calculate the score?

## 3. External API discovery.

#### 3.1. What data does the external API provide?

- Geocoding [(Link)](https://geocoding-api.open-meteo.com/v1/search)
  - City/town name → latitude, longitude, timezone, elevation, country/admin
- Weather Forecast [(Link)](https://api.open-meteo.com/v1/forecast)
  - Hourly, daily, and current variables: temperature, precipitation, snow, wind, cloud cover, sunshine, UV, visibility, WMO weathercode, etc. Default 7 forecast days (forecast_days up to 16).
  - Params:
    - `weather_code [WMO code]` - Weather condition code (e.g. rain, snow, cloudy).
    - `temperature_2m_max [°C]` - Maximum air temperature at 2 meters above ground.
    - `temperature_2m_min [°C]` - Minimum air temperature at 2 meters above ground.
    - `apparent_temperature_max [°C]` - Maximum apparent (feels-like) temperature.
    - `apparent_temperature_min [°C]` - Minimum apparent (feels-like) temperature.
    - `sunrise [ISO 8601]` - Sunrise time.
    - `sunset [ISO 8601]` - Sunset time.
    - `daylight_duration [s]` - Total duration of daylight.
    - `sunshine_duration [s]` - Total duration of direct sunshine.
    - `uv_index_max [UV index]` - Maximum UV index during the day.
    - `uv_index_clear_sky_max [UV index]` - Maximum UV index under clear-sky conditions.
    - `precipitation_sum [mm]` - Total precipitation (rain, snow, and other forms of precipitation).
    - `rain_sum [mm]` - Total accumulated rainfall.
    - `showers_sum [mm]` - Total accumulated shower precipitation.
    - `snowfall_sum [cm]` - Total accumulated snowfall.
    - `precipitation_hours [h]` - Number of hours with precipitation.
    - `precipitation_probability_max [%]` - Maximum probability of precipitation during the day.
    - `wind_speed_10m_max [km/h]` - Maximum wind speed at 10 meters above ground.
    - `wind_gusts_10m_max [km/h]` - Maximum wind gust speed at 10 meters above ground.
    - `wind_direction_10m_dominant [°]` - Dominant wind direction during the day.
    - `shortwave_radiation_sum [MJ/m²]` - Total solar shortwave radiation received at the surface.
    - `et0_fao_evapotranspiration [mm]` - Reference evapotranspiration, representing potential water loss through evaporation and plant transpiration.

Open-Meteo also offers a **Marine** API (waves, swell, sea temperature). It is **not** used in this submission: surfing scores are derived from wind and rain on the standard forecast API. Integrating Marine would mean another provider call, coastal cell selection, and more mapping — useful in production, but it does not showcase the exercise focus (layering, persistence, GraphQL, scoring design) better than keeping one forecast pipeline.

#### 3.2. What is the smoothest way to get weather parameters for the next 7 days?

- Step A — geocode (disambiguate with country if needed)

```
GET https://geocoding-api.open-meteo.com/v1/search?name= ...city... &count=1&language=en
```

- Step B — 7-day daily bundle (use lat/lon from step A)

```
GET https://api.open-meteo.com/v1/forecast?latitude=52.22977&longitude=21.01178&forecast_days=7&timezone=auto&daily=weathercode ...params
```

## 4. Assumptions and decisions.

| Topic                                                                                                                                          | To be verified                                                                                            | To assume (Ask PM)         | A decision can be made                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Who uses the app? / Do we need auth? Do we need different roles?                                                                               | -                                                                                                         | X                          | I'd create just API. Since there is no FE I don't need CORS and rate limiters. Since I should not focus on volume I will not add auth too.    |
| Should we focus on daily or hourly weather?                                                                                                    | -                                                                                                         | -                          | The descriptions says about next 7 days, so I will focus on days, not hours.                                                                  |
| "Next 7 days" means that we calculate one score for the next 7d or we calculate each day in the next 7d?                                       | -                                                                                                         | X                          | I assume that means one score per one day. But I'll create daily and weekly score.                                                            |
| Do we have a limited set of cities, or should users be able to request any city (limited by external API)?                                     | (Limits of external APIs)                                                                                 | X                          | In MVP I'd only use one city, later I'll extend it.                                                                                           |
| How the score should look like? Which parameters contribute to the score?                                                                      | (Which parameters can we use to measure it)                                                               | X                          | Probably I will create a simple score with the help of AI, but it is a topic for discussion.                                                  |
| Should users request all four activities every time, or select specific ones?                                                                  | -                                                                                                         | (To consider with FE guys) | In MVP I'll deliver one activity, then extend it with missing 3. Without selection, since we don't have FE-BE contract - it will be simplier. |
| What happens when the day changes: should I ask for missing days or ask for all 7 days again removing the old data? Does it make a difference? | -                                                                                                         | -                          | In MVP simply request for all days. Later it can be optimized.                                                                                |
| What kind of requests should I create?                                                                                                         | X                                                                                                         | -                          | -                                                                                                                                             |
| How should I store the data? Where I should store it?                                                                                          | X                                                                                                         | -                          | For MVP - no store. Later extend it.                                                                                                          |
| What is a perfect and bad weather for skiing / surfing / outdoor sightseeing / indoor sightseeing?                                             | (I can do a research about others practices and how it should be mesured, but its a topic for discussion) | X                          | In MVP I'll make it as easy , later extend or change it.                                                                                      |
| What if some of the parameters will be missing, how we should calculate the score?                                                             | -                                                                                                         | X                          | We can reply with null or try to calculate it only with parameters that we have (with min. weight).                                           |

## 5. MVP

Rules:

- One city - London. Get data about location and hardcode them. (use 3.2. step A)
- Request for forecast weather for the next 7 days (use 3.2. step B)
- Focus on skiing only, but if user asks for other activities return empty score (Suggest an interface/type response model)
- Score should be calculated by weighted average of: temperature_2m_max/min, snowfall_sum, rain_sum, sunshine_duration, windspeed_10m_max, windgusts_10m_max and weathercode - suggest values
- Create simple files (Use patterns that comply with SOLID and are separated from query logic and data operations.)
- Do not add tests
- Do not store the data
- Use graphQL
- Don't add unnecessary code - make it as simple as possible
- Do not use weather code - it is a number and can be easly changed by api provider!

## 6. Next steps:

- Finalize business requirements:
  - Extend API with all missing activities [DONE]
  - Add an API request that provides location data: [DONE]
    - Success ->return result (0, one or many cities/towns) [DONE]
    - Fail -> return Error that external api failed [DONE]
- Add scoring tests [DONE]
- Store data: [DONE]
  - What should I store? [DONE]
  - Which db I should take? SQL/NoSQL? [DONE]
- Refreshing data: [DONE]
  - How do I refresh the data? [DONE]
  - How often? [DONE]
  - What I do with old data? [DONE]
  - What if external API failed? [DONE]
- Create Error handlers - External API Error + reason, Internal Error, GraphQL Error etc. [DONE]
- Add missing unit, integration and e2e tests [DONE]
- Optimize app, cover edge cases etc. [DONE]
- Verify the app, look for improvements and simplifications [DONE]

## 7. Location

**Here is my biggest assumption.** We can go both ways:

1. List of cities/towns:

**Pros:**

- easier implementation
- lower complexity
- just one external API call instead of 2
- better control over available locations and their data quality
- easier to provide search suggestions and autocomplete
- possibility to curate locations relevant to specific activities
- independence from an external API
- faster response time

**Cons:**

- a limited number of towns
- limited list may not include all the places where you can surf and ski
- the need to update or expand the list manually or using scripts
- users cannot request arbitrary locations
- effort required to create and maintain the dataset

2. User types city/town name:

**Pros:**

- much broader geographical coverage
- more options for users
- no need to maintain a predefined list of cities
- potentially better flexibility for future features

**Cons:**

- complex implementation
- dependence on the external API
- problems caused by typos or misspelled city names
- missing locations in the external API
- issues with duplicate place names
- need to decide how to normalize and identify locations
- handling a greater number of cases with external API

**I decide to go with option 2 - It gives me a better opportunity to showcase my skills :D**

## 8. Storing data

When it comes to storing data we can go with many different directions. The main questions are:

1. Why we want to store data?
2. What do we want to store?
3. What db do we want to choose and why?

### Why we want to store data?

The simplest solution is to not save anything.
But in real live it is all about business criteria, cost, restrictions and time.

When external API has rate limiters or similar boundaries we need to store data to let api be functional. Similarly if it is slow and we want to speed up the time of our API.

When external API is expensive we would like to minimize a number requests to it. That will lower the costs. In that case good idea would be to create a list of cities with coordinates to not call geo-location API every time.

All those things are different factors that naturally force us to create a data structure and set up a database.

### What do we want to store?

In our case there are two main things - location and forecast weather. So naturally we want to safe those 2 things. We want to connect them because that's the case of this API - for location -> get weather score. To calculate score we need weather params used in the logic, so thats why we save them. Score is also good to be saved, but a source of true are params, not score, so in the future it can be updated.

In our case it is simple relation 1 to many, so I've chosen SQL db instead of NoSQL.

### What db do we want to choose and why?

It really depends on how many users do we have, what options do we need, what kind of data do we want to store etc. In this case I used sqlite just because it is the simplest. :) However, this can be easily changed with Postgres or other SQL dbs.

## 9. Removing old data

It really depends. Imho for this task there is no special need to clear this data, since we don't know the traffic, but I'll add a simple cleanup worker that works in the background as a showcase.
