(function (global) {
  "use strict";

  const CACHE_KEY = "hua-weather-v4";
  const CACHE_TTL = 10 * 60 * 1000;
  const AIR_CACHE_KEY = "hua-air-v1";
  const AIR_CACHE_TTL = 30 * 60 * 1000;
  const ADDRESS_CACHE_KEY = "hua-address-v1";
  const ADDRESS_CACHE_TTL = 24 * 60 * 60 * 1000;
  const LOCATION_TIMEOUT = 8000;
  const WEATHER_TIMEOUT = 7000;
  const AIR_TIMEOUT = 4500;
  const ADDRESS_TIMEOUT = 6000;
  const AUTO_REFRESH_INTERVAL = 10 * 60 * 1000;

  const TIME_SCENES = {
    day: { label: "日间 · 奶油晨光", color: "#f4efe4", period: "日间" },
    noon: { label: "午间 · 晴光正好", color: "#f7f0df", period: "午间" },
    night: { label: "夜深了 · 星月与窗灯", color: "#0b141a", period: "夜晚" }
  };

  const WEATHER_SCENES = {
    clear: { label: "晴朗", nightLabel: "晴夜", nightIcon: "🌙", icon: "☀", scene: null, effects: ["sun"] },
    "partly-cloudy": { label: "晴间多云", nightLabel: "多云夜", nightIcon: "☁", icon: "🌤", scene: null, effects: ["sun", "cloud-light"] },
    cloud: { label: "多云", nightLabel: "多云夜", nightIcon: "☁", icon: "☁", scene: null, effects: ["cloud-light"] },
    overcast: { label: "阴天", icon: "☁", scene: "overcast", effects: ["cloud-heavy"] },
    drizzle: { label: "毛毛雨", icon: "🌦", scene: "rain", effects: ["cloud-light", "drizzle"] },
    rain: { label: "下雨", nightLabel: "夜雨", icon: "🌧", scene: "rain", effects: ["cloud-heavy", "rain"] },
    showers: { label: "阵雨", nightLabel: "夜间阵雨", icon: "🌦", scene: "rain", effects: ["cloud-light", "rain"] },
    "freezing-rain": { label: "冻雨", icon: "🧊", scene: "sleet", color: "#dde8ee", effects: ["cloud-heavy", "rain", "ice"] },
    sleet: { label: "雨夹雪", icon: "🌨", scene: "sleet", effects: ["cloud-heavy", "rain", "snow"] },
    snow: { label: "下雪", nightLabel: "夜雪", icon: "❄", scene: "snow", effects: ["cloud-heavy", "snow"] },
    "snow-showers": { label: "阵雪", nightLabel: "夜间阵雪", icon: "🌨", scene: "snow", effects: ["cloud-light", "snow"] },
    thunder: { label: "雷电", nightLabel: "夜间雷电", icon: "⛈", scene: "thunder", effects: ["cloud-heavy", "lightning"] },
    thunderstorm: { label: "雷阵雨", nightLabel: "夜间雷雨", icon: "⛈", scene: "thunderstorm", effects: ["cloud-heavy", "rain", "lightning"] },
    hail: { label: "雷雨冰雹", icon: "⛈", scene: "thunderstorm", color: "#d1dee8", effects: ["cloud-heavy", "rain", "hail", "lightning"] },
    "hail-wind": { label: "雷雨冰雹大风", icon: "⛈", scene: "thunderstorm", color: "#c5d5e2", effects: ["cloud-heavy", "rain", "hail", "lightning", "wind", "gale"] },
    fog: { label: "大雾", icon: "🌫", scene: "fog", effects: ["fog"] },
    mist: { label: "薄雾", icon: "🌫", scene: "fog", color: "#e8eded", effects: ["mist"] },
    haze: { label: "霾", icon: "🌫", scene: "fog", color: "#e8e2d5", effects: ["haze"] },
    "haze-wind": { label: "霾伴大风", icon: "🌫", scene: "wind", color: "#ded7ca", effects: ["haze", "wind"] },
    dust: { label: "扬沙", icon: "🌪", scene: "wind", color: "#eadbc2", effects: ["dust", "wind"] },
    sandstorm: { label: "沙尘暴", icon: "🌪", scene: "wind", color: "#dbc6a6", effects: ["dust", "haze", "wind", "gale", "visibility-low"] },
    wind: { label: "大风", icon: "🌬", scene: "wind", effects: ["wind"] },
    "wind-clear": { label: "大风晴天", nightLabel: "晴夜大风", nightIcon: "🌬", icon: "🌬", scene: "wind", effects: ["sun", "wind"] },
    "wind-overcast": { label: "大风阴天", icon: "🌬", scene: "wind", effects: ["cloud-heavy", "wind"] },
    "rain-wind": { label: "风雨", nightLabel: "夜间风雨", icon: "🌧", scene: "rain", effects: ["cloud-heavy", "rain", "wind"] },
    "snow-wind": { label: "风雪", nightLabel: "夜间风雪", icon: "🌨", scene: "snow", effects: ["cloud-heavy", "snow", "wind"] },
    blizzard: { label: "暴风雪", icon: "🌨", scene: "snow", effects: ["cloud-heavy", "snow", "wind", "gale", "visibility-low"] },
    "thunder-wind": { label: "雷雨大风", icon: "⛈", scene: "thunderstorm", effects: ["cloud-heavy", "rain", "lightning", "wind"] },
    "rain-fog": { label: "雨雾", icon: "🌫", scene: "fog", effects: ["cloud-heavy", "rain", "fog"] },
    "snow-fog": { label: "雪雾", icon: "🌫", scene: "fog", effects: ["cloud-heavy", "snow", "fog"] },
    "fog-wind": { label: "雾伴大风", icon: "🌫", scene: "fog", effects: ["fog", "wind"] },
    heat: { label: "高温日晒", nightLabel: "高温闷热", nightIcon: "🌙", icon: "☀", scene: "heat", effects: ["sun", "heat"] },
    muggy: { label: "闷热", icon: "🌤", scene: null, effects: ["sun", "humid"] },
    "muggy-overcast": { label: "闷热阴天", icon: "☁", scene: "overcast", effects: ["cloud-heavy", "humid"] },
    "heat-thunderstorm": { label: "高温雷雨", icon: "⛈", scene: "thunderstorm", color: "#dfd7c6", effects: ["cloud-heavy", "rain", "lightning", "heat"] },
    "dry-hot-wind": { label: "干热风", icon: "🌬", scene: "wind", color: "#f0dfbd", effects: ["sun", "heat", "wind"] },
    sunshower: { label: "太阳雨", icon: "🌦", scene: "rain", effects: ["sun", "cloud-light", "rain"] },
    "sun-snow": { label: "太阳雪", icon: "🌨", scene: "snow", effects: ["sun", "cloud-light", "snow"] }
  };

  const SCENE_COLORS = {
    overcast: "#e4e8e7",
    rain: "#dce6eb",
    thunder: "#cfdae1",
    thunderstorm: "#c8d5de",
    fog: "#e5eaea",
    heat: "#f8e6c2",
    wind: "#e7eee8",
    snow: "#eef3f5",
    sleet: "#e2eaee"
  };

  const WEATHER_TIPS = {
    rain: { title: "下雨提醒", icon: "☔", text: "天气可能会下雨，记得带伞，不要淋湿了哦！喵~" },
    cooling: { title: "降温提醒", icon: "🧣", text: "天气温度下降，注意防寒保暖哦！喵~" },
    heat: { title: "高温日晒提醒", icon: "🧴", text: "今天紫外线较强，涂防晒霜了吗？喵~" },
    overcast: { title: "阴天提醒", icon: "☁", text: "天阴阴的，真适合睡觉呢！喵~" },
    clear: { title: "好天气", icon: "🌤", text: "今天天气真好，你想我了吗？喵~" },
    thunder: { title: "雷电提醒", icon: "⚡", text: "有雷电哦，先别站在空旷的地方，快躲进屋里！喵~" },
    thunderstorm: { title: "雷阵雨提醒", icon: "⛈", text: "又打雷又下雨，好想躺进你怀里！喵~" },
    snow: { title: "下雪提醒", icon: "❄", text: "下雪啦，路面可能会滑，记得慢慢走哦！喵~" },
    sleet: { title: "雨夹雪提醒", icon: "🌨", text: "雨夹雪来啦，出门要穿暖一点，小心路滑哦！喵~" },
    wind: { title: "大风提醒", icon: "🌬", text: "风有点大，出门记得把外套扣好，别被吹跑啦！喵~" },
    fog: { title: "大雾提醒", icon: "🌫", text: "雾蒙蒙的，出门记得慢一点，注意看清路哦！喵~" },
    "partly-cloudy": { title: "晴间多云提醒", icon: "🌤", text: "太阳和云朵轮流上班，适合出门走走，也记得带件薄外套哦！喵~" },
    drizzle: { title: "毛毛雨提醒", icon: "🌦", text: "外面飘着毛毛雨，雨不大但容易打湿头发，带把伞更安心哦！喵~" },
    showers: { title: "阵雨提醒", icon: "🌦", text: "阵雨说来就来，出门记得带伞，别被突然淋湿哦！喵~" },
    "freezing-rain": { title: "冻雨提醒", icon: "🧊", text: "路面可能会结冰，走路和开车都要慢一点哦！喵~" },
    "snow-showers": { title: "阵雪提醒", icon: "🌨", text: "阵雪可能会一阵一阵飘下来，出门记得穿暖一点哦！喵~" },
    hail: { title: "冰雹提醒", icon: "🧊", text: "可能有冰雹，快躲进坚固的室内，别站在露天哦！喵~" },
    "hail-wind": { title: "雷雨冰雹大风提醒", icon: "⛈", text: "冰雹、雷雨和大风一起来了，先躲进安全的室内，别靠近窗边哦！喵~" },
    mist: { title: "薄雾提醒", icon: "🌫", text: "外面有点薄雾，视线稍微差一点，出门慢一点就好哦！喵~" },
    haze: { title: "霾提醒", icon: "😷", text: "空气有点灰蒙蒙的，出门可以戴口罩，回家记得洗脸哦！喵~" },
    "haze-wind": { title: "霾伴大风提醒", icon: "😷", text: "空气灰蒙蒙的还刮着风，出门戴口罩，回家记得洗脸哦！喵~" },
    dust: { title: "扬沙提醒", icon: "🌪", text: "风沙来啦，记得戴口罩和护目镜，尽量少在户外停留哦！喵~" },
    sandstorm: { title: "沙尘暴提醒", icon: "🌪", text: "沙尘暴来啦，快关好门窗，尽量别出门哦！喵~" },
    muggy: { title: "闷热提醒", icon: "💧", text: "天气又热又潮，记得多喝水，找个凉快的地方歇一歇哦！喵~" },
    sunshower: { title: "太阳雨提醒", icon: "🌦", text: "太阳雨来啦，东边日出西边雨，记得带伞也别忘了看彩虹哦！喵~" },
    "sun-snow": { title: "太阳雪提醒", icon: "🌨", text: "太阳雪来啦，雪花和阳光一起出现，出门记得保暖哦！喵~" },
    "wind-clear": { title: "大风晴天提醒", icon: "🌬", text: "今天是大风晴天，阳光很好，但风有点大，出门把外套扣好哦！喵~" },
    "wind-overcast": { title: "大风阴天提醒", icon: "🌬", text: "今天是大风阴天，天色灰灰的，风也有点大，出门注意保暖哦！喵~" },
    "rain-wind": { title: "风雨提醒", icon: "🌧", text: "风雨一起来了，记得带伞，也要小心被风吹歪哦！喵~" },
    "snow-wind": { title: "风雪提醒", icon: "🌨", text: "风雪交加，出门记得穿暖一点，注意防滑哦！喵~" },
    blizzard: { title: "暴风雪提醒", icon: "🌨", text: "暴风雪来啦，能见度可能会变低，尽量少出门，注意保暖哦！喵~" },
    "thunder-wind": { title: "雷雨大风提醒", icon: "⛈", text: "雷电还刮着大风，先躲进屋里，不要靠近窗边哦！喵~" },
    "rain-fog": { title: "雨雾提醒", icon: "🌫", text: "雨雾蒙蒙，路上能见度低，出门慢一点，注意安全哦！喵~" },
    "snow-fog": { title: "雪雾提醒", icon: "🌫", text: "雪雾交加，视线不太好，出门记得保暖并放慢脚步哦！喵~" },
    "fog-wind": { title: "雾伴大风提醒", icon: "🌫", text: "雾里还刮着风，视线不太好，出门慢一点，注意安全哦！喵~" },
    "heat-thunderstorm": { title: "高温雷雨提醒", icon: "⛈", text: "又闷又热还打雷下雨，先躲雨，别在雷雨里停留哦！喵~" },
    "muggy-overcast": { title: "闷热阴天提醒", icon: "☁", text: "天色阴阴的又闷又潮，记得多喝水，找机会透透气哦！喵~" },
    "dry-hot-wind": { title: "干热风提醒", icon: "🌬", text: "天气又热又干还有风，记得多喝水，注意防晒和补水哦！喵~" }
  };

  const PHENOMENON_LABELS = {
    sun: "太阳",
    cloud: "云",
    "cloud-light": "薄云",
    "cloud-heavy": "厚云",
    rain: "雨",
    drizzle: "毛毛雨",
    showers: "阵雨",
    snow: "雪",
    sleet: "雨夹雪",
    "freezing-rain": "冻雨",
    hail: "冰雹",
    thunder: "雷电",
    lightning: "闪电",
    fog: "雾",
    mist: "薄雾",
    wind: "大风",
    gale: "强风",
    heat: "高温日晒",
    humid: "潮湿",
    cooling: "降温",
    haze: "霾",
    dust: "沙尘",
    ice: "结冰风险",
    "visibility-low": "能见度低",
    night: "夜间"
  };

  function classifyTime(value) {
    const hour = value instanceof Date ? value.getHours() : Number(value);
    if (!Number.isFinite(hour)) return "day";
    if (hour >= 11 && hour < 14) return "noon";
    if (hour >= 5 && hour < 11) return "day";
    if (hour >= 14 && hour < 18) return "day";
    return "night";
  }

  function classifyWeather(code, windSpeed, temperature, explicitWind, uvIndex) {
    const weatherCode = Number(code);
    const wind = Number(windSpeed);
    const temp = Number(temperature);
    const uv = Number(uvIndex);
    const safeWind = Number.isFinite(wind) ? wind : 0;
    const safeTemp = Number.isFinite(temp) ? temp : 15;
    const safeUv = Number.isFinite(uv) ? uv : 0;
    const hasStrongWind = safeWind >= 10.8 || (explicitWind === true && safeWind >= 8);

    if ([56, 57, 66, 67].includes(weatherCode)) return "sleet";
    if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) return "snow";
    if ([95].includes(weatherCode)) return "thunder";
    if ([96, 99].includes(weatherCode)) return "thunderstorm";
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(weatherCode)) {
      if (safeTemp <= 0.5) return "sleet";
      return "rain";
    }
    if ([45, 48].includes(weatherCode)) return "fog";
    if (hasStrongWind) return "wind";
    if ([0, 1, 2].includes(weatherCode) && (safeTemp >= 33 || safeUv >= 7.5)) return "heat";
    if ([2, 3].includes(weatherCode)) return "overcast";
    return "clear";
  }

  function finiteNumber(value, fallback) {
    if (value === null || value === undefined || value === "") return fallback;
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function uniqueList(values) {
    return values.filter((value, index) => value && values.indexOf(value) === index);
  }

  function normalizeEffectsForTime(effects, isNight) {
    const list = uniqueList((Array.isArray(effects) ? effects : []).slice());
    if (isNight) {
      return uniqueList(list.filter(effect => effect !== "sun").concat(["moon", "stars"]));
    }
    return uniqueList(list.filter(effect => effect !== "moon" && effect !== "stars"));
  }

  function analyzeWeather(observation, options) {
    const input = observation || {};
    const settings = options || {};
    const code = finiteNumber(input.code ?? input.weather_code ?? input.weathercode, 0);
    const temperature = finiteNumber(input.temperature ?? input.temperature_2m, 15);
    const humidity = finiteNumber(input.humidity ?? input.relative_humidity_2m, 50);
    const windSpeed = finiteNumber(input.windSpeed ?? input.wind_speed_10m, 0);
    const hasTemperature = finiteNumber(input.temperature ?? input.temperature_2m, null) !== null;
    const windGust = finiteNumber(input.windGust ?? input.wind_gusts_10m, 0);
    const precipitation = finiteNumber(input.precipitation, 0);
    const rain = input.rain === undefined || input.rain === null ? null : finiteNumber(input.rain, null);
    const showers = input.showers === undefined || input.showers === null ? null : finiteNumber(input.showers, null);
    const snowfall = input.snowfall === undefined || input.snowfall === null ? null : finiteNumber(input.snowfall, null);
    const cloudCover = input.cloudCover === undefined || input.cloudCover === null
      ? (input.cloud_cover === undefined || input.cloud_cover === null ? null : finiteNumber(input.cloud_cover, null))
      : finiteNumber(input.cloudCover, null);
    const visibility = input.visibility === undefined || input.visibility === null ? null : finiteNumber(input.visibility, null);
    const uvIndex = finiteNumber(input.uvIndex ?? input.uv_index, 0);
    const airQuality = settings.airQuality || input.airQuality || null;
    const cooling = Boolean(settings.cooling ?? input.cooling);
    let isDay = input.isDay ?? input.is_day;
    if (isDay === undefined || isDay === null) {
      isDay = settings.timeScene ? settings.timeScene !== "night" : true;
    } else {
      isDay = Number(isDay) === 1 || isDay === true;
    }

    const isFreezingCode = [56, 57, 66, 67].includes(code);
    const isDrizzleCode = [51, 53, 55].includes(code);
    const isShowerCode = [80, 81, 82].includes(code);
    const isRainCode = [61, 63, 65, 80, 81, 82].includes(code);
    const isSnowCode = [71, 73, 75, 77, 85, 86].includes(code);
    const isSnowShowerCode = [85, 86].includes(code);
    const isThunderCode = code === 95;
    const isHailCode = [96, 99].includes(code);

    const rainAmount = rain !== null ? rain : (isRainCode || isDrizzleCode || isShowerCode ? Math.max(0, precipitation) : 0);
    const showerAmount = showers !== null ? showers : 0;
    const snowAmount = snowfall !== null ? snowfall : (isSnowCode ? Math.max(0, precipitation) : 0);
    const hasRainSignal = isRainCode || isDrizzleCode || rainAmount > 0.05 || showerAmount > 0.05 || (isThunderCode && precipitation > 0.1);
    const hasSnowSignal = isSnowCode || snowAmount > 0.05;
    const hasHailSignal = isHailCode;
    const hasThunderSignal = isThunderCode || isHailCode;
    const hasSleet = !isFreezingCode && ((hasRainSignal && hasSnowSignal) || (hasRainSignal && hasTemperature && temperature <= 0.5));
    const hasFog = [45, 48].includes(code) || (visibility !== null && visibility <= 1000);
    const hasMist = !hasFog && visibility !== null && visibility > 1000 && visibility <= 5000;
    const hasWind = windSpeed >= 10.8;
    const hasGale = windSpeed >= 17.2 || (hasWind && windGust >= 24.5);
    const strongGust = windGust >= 17.2;
    const pm25 = finiteNumber(airQuality && airQuality.pm25, null);
    const pm10 = finiteNumber(airQuality && airQuality.pm10, null);
    const dustLevel = finiteNumber(airQuality && airQuality.dust, null);
    const hasSandstorm = !hasFog && (dustLevel >= 400 || ((pm10 ?? 0) >= 500 && hasWind));
    const hasDust = !hasFog && !hasSandstorm && (dustLevel >= 150 || ((pm10 ?? 0) >= 250 && (windSpeed >= 8 || strongGust)));
    const hasHaze = !hasFog && !hasSandstorm && !hasDust && ((pm25 ?? 0) >= 75 || (pm10 ?? 0) >= 150);
    const hasBlizzard = hasSnowSignal && (hasWind || strongGust) && visibility !== null
      && (visibility <= 1000 || (visibility <= 2000 && (hasGale || windGust >= 24.5)));
    const clearCode = [0, 1].includes(code);
    const partlyCode = code === 2;
    const overcastCode = code === 3;
    const cloudKnown = cloudCover !== null;
    const hasSun = isDay && !hasHailSignal && !hasSandstorm && !hasDust && (clearCode || partlyCode
      || ((hasRainSignal || hasSnowSignal || hasThunderSignal) && cloudKnown && cloudCover <= 60));
    const heavyCloud = overcastCode || (cloudKnown && cloudCover >= 80) || ((hasRainSignal || hasSnowSignal || hasThunderSignal) && !hasSun);
    const hasCloud = partlyCode || overcastCode || (cloudKnown && cloudCover >= 30)
      || hasRainSignal || hasSnowSignal || hasThunderSignal;
    const hasHeat = hasTemperature && (temperature >= 33 || (isDay && uvIndex >= 7.5)) && !hasSnowSignal && !hasFog && !isFreezingCode;
    const hasMuggy = hasTemperature && temperature >= 28 && humidity >= 75 && !hasSnowSignal && !isFreezingCode;
    const hasIceRisk = isFreezingCode || (hasRainSignal && hasTemperature && temperature <= 1) || (hasSnowSignal && hasTemperature && temperature <= 0 && humidity >= 85);

    let kind;
    if (isHailCode) kind = hasWind ? "hail-wind" : "hail";
    else if (hasBlizzard) kind = "blizzard";
    else if (isFreezingCode) kind = "freezing-rain";
    else if (hasSleet) kind = "sleet";
    else if (hasSnowSignal) {
      if (hasFog || hasMist) kind = "snow-fog";
      else if (hasWind) kind = "snow-wind";
      else if (hasSun) kind = "sun-snow";
      else if (isSnowShowerCode) kind = "snow-showers";
      else kind = "snow";
    } else if (hasThunderSignal) {
      if (hasWind) kind = "thunder-wind";
      else if (hasHeat) kind = "heat-thunderstorm";
      else if (hasRainSignal) kind = "thunderstorm";
      else kind = "thunder";
    } else if (hasRainSignal) {
      if (hasFog || hasMist) kind = "rain-fog";
      else if (hasWind) kind = "rain-wind";
      else if (hasSun) kind = "sunshower";
      else if (isDrizzleCode) kind = "drizzle";
      else if (isShowerCode) kind = "showers";
      else kind = "rain";
    } else if (hasFog) {
      kind = hasWind ? "fog-wind" : "fog";
    } else if (hasMist) {
      kind = hasWind ? "fog-wind" : "mist";
    } else if (hasSandstorm) {
      kind = "sandstorm";
    } else if (hasDust) {
      kind = "dust";
    } else if (hasHaze) {
      kind = hasWind ? "haze-wind" : "haze";
    } else if (hasHeat && hasWind && humidity < 45 && hasSun) {
      kind = "dry-hot-wind";
    } else if (hasWind) {
      if (hasSun) kind = "wind-clear";
      else if (heavyCloud || overcastCode) kind = "wind-overcast";
      else kind = "wind";
    } else if (hasHeat) {
      kind = heavyCloud ? "muggy-overcast" : "heat";
    } else if (hasMuggy) {
      kind = heavyCloud ? "muggy-overcast" : "muggy";
    } else if (overcastCode || (cloudKnown && cloudCover >= 80)) {
      kind = "overcast";
    } else if (partlyCode || (cloudKnown && cloudCover >= 30)) {
      kind = "partly-cloudy";
    } else {
      kind = "clear";
    }

    const meta = WEATHER_SCENES[kind] || WEATHER_SCENES.clear;
    let effects = (meta.effects || []).slice();
    if (hasSun) effects.push("sun");
    else effects = effects.filter(effect => effect !== "sun");
    if (hasCloud) effects.push(hasSun || !heavyCloud ? "cloud-light" : "cloud-heavy");
    if (hasRainSignal || hasSleet || isFreezingCode) effects.push("rain");
    if (isDrizzleCode) effects.push("drizzle");
    if (isShowerCode) effects.push("showers");
    if (hasSnowSignal || hasSleet) effects.push("snow");
    if (hasHailSignal) effects.push("hail");
    if (hasThunderSignal) effects.push("lightning");
    if (hasFog && !hasBlizzard) effects.push("fog");
    if (hasMist) effects.push("mist");
    if (hasWind) effects.push("wind");
    if (hasGale) effects.push("gale");
    if (hasHeat) effects.push("heat");
    if (hasMuggy) effects.push("humid");
    if (hasHaze || hasSandstorm) effects.push("haze");
    if (hasDust || hasSandstorm) effects.push("dust");
    if (hasIceRisk) effects.push("ice");
    if (hasBlizzard) effects.push("visibility-low");
    effects = normalizeEffectsForTime(effects, !isDay);

    const phenomena = uniqueList([
      hasSun ? "sun" : null,
      hasCloud ? (hasSun || !heavyCloud ? "cloud-light" : "cloud-heavy") : null,
      hasRainSignal ? "rain" : null,
      isDrizzleCode ? "drizzle" : null,
      isShowerCode ? "showers" : null,
      hasSnowSignal ? "snow" : null,
      hasSleet ? "sleet" : null,
      isFreezingCode ? "freezing-rain" : null,
      hasHailSignal ? "hail" : null,
      hasThunderSignal ? "thunder" : null,
      hasThunderSignal ? "lightning" : null,
      hasFog && !hasBlizzard ? "fog" : null,
      hasMist ? "mist" : null,
      hasWind ? "wind" : null,
      hasGale ? "gale" : null,
      hasHeat ? "heat" : null,
      hasMuggy ? "humid" : null,
      cooling ? "cooling" : null,
      hasHaze || hasSandstorm ? "haze" : null,
      hasDust || hasSandstorm ? "dust" : null,
      hasIceRisk ? "ice" : null,
      hasBlizzard ? "visibility-low" : null,
      !isDay ? "night" : null
    ]);
    const phenomenaLabels = uniqueList(phenomena.map(tag => PHENOMENON_LABELS[tag] || "").filter(Boolean));

    let label = meta.label;
    if (!isDay && meta.nightLabel) label = meta.nightLabel;
    if (kind === "rain-wind" && hasSun) label = "太阳雨伴大风";
    if (kind === "snow-wind" && hasSun) label = "太阳雪伴大风";
    if (kind === "rain-fog" && hasSun) label = "太阳雨雾";
    if (kind === "fog" && hasSun) label = "晴雾";
    if (kind === "wind-overcast" && (hasHeat || hasMuggy)) label = "闷热大风阴天";
    const icon = !isDay && meta.nightIcon ? meta.nightIcon : meta.icon;

    return {
      kind,
      condition: kind,
      label,
      icon,
      scene: meta.scene,
      color: meta.color || null,
      effects,
      phenomena,
      phenomenaLabels,
      isDay,
      airQuality
    };
  }

  function resolveScene(timeScene, weatherKind, hasLocation, weather) {
    const safeTime = TIME_SCENES[timeScene] ? timeScene : "day";
    const weatherInfo = hasLocation
      ? (weather && weather.kind
        ? weather
        : (weatherKind && WEATHER_SCENES[weatherKind] ? Object.assign({ kind: weatherKind }, WEATHER_SCENES[weatherKind]) : null))
      : null;
    const weatherScene = weatherInfo && weatherInfo.scene ? weatherInfo.scene : null;
    const scene = weatherScene || safeTime;
    const base = TIME_SCENES[safeTime];
    const isNight = safeTime === "night";
    const meta = weatherInfo && WEATHER_SCENES[weatherInfo.kind] ? WEATHER_SCENES[weatherInfo.kind] : null;
    const color = weatherInfo && weatherInfo.color
      ? weatherInfo.color
      : weatherScene
        ? (isNight ? "#09141a" : (SCENE_COLORS[weatherScene] || base.color))
        : base.color;
    const label = weatherInfo
      ? (isNight && meta && meta.nightLabel ? meta.nightLabel : weatherInfo.label)
      : base.label;
    const effects = normalizeEffectsForTime(
      weatherInfo && Array.isArray(weatherInfo.effects)
        ? weatherInfo.effects
        : (isNight ? ["moon", "stars"] : ["sun"]),
      isNight
    );
    return {
      timeScene: safeTime,
      weatherScene,
      weatherKind: weatherInfo ? weatherInfo.kind : null,
      scene,
      label,
      color,
      isNight,
      effects
    };
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function formatClock(value) {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "--:--:--";
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function formatDate(value) {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    return `${date.getMonth() + 1}月${date.getDate()}日 ${weekdays[date.getDay()]}`;
  }

  function validateCoordinates(latitude, longitude) {
    const lat = Number(latitude);
    const lon = Number(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
    return { latitude: lat, longitude: lon };
  }

  function weatherUrl(latitude, longitude) {
    const coords = validateCoordinates(latitude, longitude);
    if (!coords) return "";
    const query = new URLSearchParams({
      latitude: String(coords.latitude),
      longitude: String(coords.longitude),
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,rain,showers,snowfall,cloud_cover,is_day,visibility,wind_gusts_10m,uv_index",
      hourly: "temperature_2m,weather_code,precipitation_probability,wind_speed_10m,cloud_cover,is_day,rain,showers,snowfall,visibility,wind_gusts_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,rain_sum,showers_sum,snowfall_sum,sunshine_duration,precipitation_hours,cloud_cover_mean,uv_index_max",
      past_days: "1",
      forecast_days: "3",
      wind_speed_unit: "ms",
      timezone: "auto"
    });
    return `https://api.open-meteo.com/v1/forecast?${query.toString()}`;
  }

  function airQualityUrl(latitude, longitude) {
    const coords = validateCoordinates(latitude, longitude);
    if (!coords) return "";
    const query = new URLSearchParams({
      latitude: String(coords.latitude),
      longitude: String(coords.longitude),
      current: "pm10,pm2_5,dust,uv_index",
      timezone: "auto"
    });
    return `https://air-quality-api.open-meteo.com/v1/air-quality?${query.toString()}`;
  }

  function normalizeAirQuality(payload) {
    const data = payload || {};
    const current = data.current && typeof data.current === "object" ? data.current : data;
    const pm25 = roundedNumber(current.pm2_5 ?? current.pm25, 1);
    const pm10 = roundedNumber(current.pm10, 1);
    const dust = roundedNumber(current.dust, 1);
    const uvIndex = roundedNumber(current.uv_index ?? current.uvIndex, 1);
    if (pm25 === null && pm10 === null && dust === null) return null;
    return {
      time: typeof current.time === "string" ? current.time : "",
      pm25,
      pm10,
      dust,
      uvIndex
    };
  }

  function addressUrl(latitude, longitude) {
    const coords = validateCoordinates(latitude, longitude);
    if (!coords) return "";
    const query = new URLSearchParams({
      latitude: String(coords.latitude),
      longitude: String(coords.longitude),
      localityLanguage: "zh-Hans"
    });
    return `https://api.bigdatacloud.net/data/reverse-geocode-client?${query.toString()}`;
  }

  function normalizeAddress(payload) {
    const data = payload || {};
    const country = typeof data.countryName === "string" ? data.countryName.trim() : "";
    const isChina = /中国|中华人民共和国|china/i.test(country);
    const values = [data.principalSubdivision, data.city, data.locality]
      .map(value => typeof value === "string" ? value.trim() : "")
      .filter(Boolean);
    if (country && !isChina) values.push(country);
    const unique = values.filter((value, index) => values.indexOf(value) === index);
    const short = data.city || data.locality || data.principalSubdivision || country || "当前位置";
    return {
      full: unique.join("") || short,
      short
    };
  }

  function roundedNumber(value, digits) {
    const number = Number(value);
    if (!Number.isFinite(number)) return null;
    return digits === 0 ? Math.round(number) : Number(number.toFixed(digits));
  }

  function weekdayLabel(dateText) {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateText || ""));
    if (!match) return String(dateText || "");
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
    return ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][date.getDay()] || "";
  }

  function resolveTodayIndex(daily, currentTime) {
    if (!daily || !Array.isArray(daily.time) || !daily.time.length) return 0;
    const currentDate = String(currentTime || "").slice(0, 10);
    if (currentDate) {
      const exact = daily.time.findIndex(value => String(value || "").slice(0, 10) === currentDate);
      if (exact >= 0) return exact;
    }
    return 0;
  }

  function dailyMeanTemperature(daily, index) {
    if (!daily) return null;
    const mean = Number(daily.temperature_2m_mean && daily.temperature_2m_mean[index]);
    if (Number.isFinite(mean)) return mean;
    const max = Number(daily.temperature_2m_max && daily.temperature_2m_max[index]);
    const min = Number(daily.temperature_2m_min && daily.temperature_2m_min[index]);
    if (Number.isFinite(max) && Number.isFinite(min)) return (max + min) / 2;
    return null;
  }

  function detectCooling(daily, todayIndex) {
    if (!daily || !Array.isArray(daily.time)) return { cooling: false, delta: 0 };
    const currentIndex = Number.isInteger(todayIndex) ? todayIndex : resolveTodayIndex(daily, "");
    const today = dailyMeanTemperature(daily, currentIndex);
    const yesterday = currentIndex > 0 ? dailyMeanTemperature(daily, currentIndex - 1) : null;
    const tomorrow = dailyMeanTemperature(daily, currentIndex + 1);
    const pastDrop = today !== null && yesterday !== null ? yesterday - today : 0;
    const upcomingDrop = today !== null && tomorrow !== null ? today - tomorrow : 0;
    const delta = Math.max(pastDrop, upcomingDrop);
    return {
      cooling: pastDrop >= 4 || upcomingDrop >= 5,
      delta: Number(delta.toFixed(1))
    };
  }

  function buildWeatherTips(kind, cooling) {
    const analysis = kind && typeof kind === "object" ? kind : null;
    const weatherKind = analysis ? analysis.kind : kind;
    const safeKind = WEATHER_SCENES[weatherKind] ? weatherKind : "clear";
    const hasCooling = cooling !== undefined
      ? Boolean(cooling)
      : Boolean(analysis && Array.isArray(analysis.phenomena) && analysis.phenomena.includes("cooling"));
    const meta = WEATHER_TIPS[safeKind] || WEATHER_TIPS.clear;
    const tip = Object.assign({ key: safeKind }, meta);
    if (hasCooling) {
      tip.secondary = Object.assign({ key: "cooling" }, WEATHER_TIPS.cooling);
    }
    return [tip];
  }

  function normalizeHourly(payload, currentTime) {
    const hourly = payload && payload.hourly;
    if (!hourly || !Array.isArray(hourly.time)) return [];
    const currentKey = currentTime ? String(currentTime).slice(0, 13) : "";
    let startIndex = currentKey ? hourly.time.findIndex(value => String(value).slice(0, 13) >= currentKey) : 0;
    if (startIndex < 0) startIndex = 0;
    const items = [];
    for (let index = startIndex; index < hourly.time.length && items.length < 24; index++) {
      const rawTime = String(hourly.time[index] || "");
      const code = Number(hourly.weather_code && hourly.weather_code[index]);
      if (!Number.isFinite(code)) continue;
      const temperature = Number(hourly.temperature_2m && hourly.temperature_2m[index]);
      const windSpeed = Number(hourly.wind_speed_10m && hourly.wind_speed_10m[index]);
      const analysis = analyzeWeather({
        code,
        temperature,
        windSpeed,
        windGust: hourly.wind_gusts_10m && hourly.wind_gusts_10m[index],
        precipitation: hourly.precipitation && hourly.precipitation[index],
        rain: hourly.rain && hourly.rain[index],
        showers: hourly.showers && hourly.showers[index],
        snowfall: hourly.snowfall && hourly.snowfall[index],
        cloudCover: hourly.cloud_cover && hourly.cloud_cover[index],
        visibility: hourly.visibility && hourly.visibility[index],
        isDay: hourly.is_day && hourly.is_day[index]
      });
      items.push({
        rawTime,
        time: rawTime.length >= 16 ? rawTime.slice(11, 16) : rawTime,
        date: rawTime.length >= 10 ? rawTime.slice(5, 10).replace("-", "/") : "",
        temperature: roundedNumber(temperature, 0),
        kind: analysis.kind,
        label: analysis.label,
        icon: analysis.icon,
        effects: analysis.effects,
        phenomena: analysis.phenomena,
        precipitation: roundedNumber(hourly.precipitation_probability && hourly.precipitation_probability[index], 0),
        windSpeed: roundedNumber(windSpeed, 1)
      });
    }
    return items;
  }

  function normalizeDaily(payload, currentTime, todayIndex) {
    const daily = payload && payload.daily;
    if (!daily || !Array.isArray(daily.time)) return [];
    const items = [];
    const startIndex = Number.isInteger(todayIndex) ? todayIndex : resolveTodayIndex(daily, currentTime);
    for (let index = startIndex; index < daily.time.length && items.length < 3; index++) {
      const rawDate = String(daily.time[index] || "");
      const code = Number(daily.weather_code && daily.weather_code[index]);
      if (!Number.isFinite(code)) continue;
      const temperatureMax = Number(daily.temperature_2m_max && daily.temperature_2m_max[index]);
      const temperatureMin = Number(daily.temperature_2m_min && daily.temperature_2m_min[index]);
      const windSpeed = Number(daily.wind_speed_10m_max && daily.wind_speed_10m_max[index]);
      const uvIndex = Number(daily.uv_index_max && daily.uv_index_max[index]);
      const analysis = analyzeWeather({
        code,
        temperature: temperatureMax,
        windSpeed,
        windGust: daily.wind_gusts_10m_max && daily.wind_gusts_10m_max[index],
        precipitation: daily.precipitation_sum && daily.precipitation_sum[index],
        rain: daily.rain_sum && daily.rain_sum[index],
        showers: daily.showers_sum && daily.showers_sum[index],
        snowfall: daily.snowfall_sum && daily.snowfall_sum[index],
        cloudCover: daily.cloud_cover_mean && daily.cloud_cover_mean[index],
        uvIndex,
        isDay: true
      });
      const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(rawDate);
      const dayOffset = items.length;
      items.push({
        date: rawDate,
        dateLabel: match ? `${Number(match[2])}月${Number(match[3])}日` : rawDate,
        dayLabel: dayOffset === 0 ? "今天" : dayOffset === 1 ? "明天" : weekdayLabel(rawDate),
        temperatureMax: roundedNumber(temperatureMax, 0),
        temperatureMin: roundedNumber(temperatureMin, 0),
        temperatureMean: roundedNumber(dailyMeanTemperature(daily, index), 1),
        uvIndex: roundedNumber(uvIndex, 1),
        kind: analysis.kind,
        label: analysis.label,
        icon: analysis.icon,
        effects: analysis.effects,
        phenomena: analysis.phenomena,
        precipitation: roundedNumber(daily.precipitation_probability_max && daily.precipitation_probability_max[index], 0),
        windSpeed: roundedNumber(windSpeed, 1)
      });
    }
    return items;
  }

  function normalizeWeather(payload, airQuality) {
    const current = payload && payload.current ? payload.current : payload && payload.current_weather ? payload.current_weather : null;
    if (!current) throw new Error("weather_payload_invalid");
    const temperature = Number(current.temperature_2m ?? current.temperature);
    const code = Number(current.weather_code ?? current.weathercode);
    const windSpeed = Number(current.wind_speed_10m ?? current.windspeed);
    if (!Number.isFinite(code)) throw new Error("weather_code_invalid");
    const currentTime = current.time || payload.currentTime || "";
    const rawDaily = payload.daily;
    const todayIndex = resolveTodayIndex(rawDaily, currentTime);
    const todayUv = Number(rawDaily && rawDaily.uv_index_max && rawDaily.uv_index_max[todayIndex]);
    const uvIndex = finiteNumber(current.uv_index ?? current.uvIndex, finiteNumber(todayUv, 0));
    const rawAir = airQuality !== undefined ? airQuality : payload.airQuality;
    const normalizedAir = rawAir
      ? (rawAir.pm25 !== undefined || rawAir.pm10 !== undefined ? rawAir : normalizeAirQuality(rawAir))
      : null;
    const observation = {
      code,
      temperature: finiteNumber(temperature, null),
      humidity: finiteNumber(current.relative_humidity_2m ?? current.humidity, null),
      windSpeed: finiteNumber(windSpeed, null),
      windGust: finiteNumber(current.wind_gusts_10m ?? current.windGust, null),
      precipitation: finiteNumber(current.precipitation, null),
      rain: finiteNumber(current.rain, null),
      showers: finiteNumber(current.showers, null),
      snowfall: finiteNumber(current.snowfall, null),
      cloudCover: finiteNumber(current.cloud_cover ?? current.cloudCover, null),
      visibility: finiteNumber(current.visibility, null),
      uvIndex,
      isDay: current.is_day === undefined || current.is_day === null ? true : Number(current.is_day) === 1,
      airQuality: normalizedAir
    };
    const hourly = Array.isArray(payload.hourly) ? payload.hourly : normalizeHourly(payload, currentTime);
    const daily = Array.isArray(payload.daily) ? payload.daily : normalizeDaily(payload, currentTime, todayIndex);
    const cooling = detectCooling(rawDaily, todayIndex);
    const analysis = analyzeWeather(observation, { cooling: cooling.cooling, airQuality: normalizedAir });
    return {
      kind: analysis.kind,
      condition: analysis.condition,
      code,
      temperature: Number.isFinite(temperature) ? Math.round(temperature) : null,
      windSpeed: Number.isFinite(windSpeed) ? Number(windSpeed.toFixed(1)) : null,
      windGust: roundedNumber(observation.windGust, 1),
      cloudCover: roundedNumber(observation.cloudCover, 0),
      visibility: roundedNumber(observation.visibility, 0),
      rain: roundedNumber(observation.rain, 2),
      showers: roundedNumber(observation.showers, 2),
      snowfall: roundedNumber(observation.snowfall, 2),
      isDay: observation.isDay,
      airQuality: normalizedAir,
      observation,
      feelsLike: roundedNumber(current.apparent_temperature ?? current.feelsLike, 0),
      humidity: roundedNumber(observation.humidity, 0),
      precipitation: roundedNumber(current.precipitation, 1),
      uvIndex: roundedNumber(uvIndex, 1),
      currentTime,
      label: analysis.label,
      icon: analysis.icon,
      scene: analysis.scene,
      color: analysis.color,
      effects: analysis.effects,
      phenomena: analysis.phenomena,
      phenomenaLabels: analysis.phenomenaLabels,
      temperatureTrend: cooling,
      tips: buildWeatherTips(analysis, cooling.cooling),
      hourly,
      daily
    };
  }

  function isWeatherFresh(payload, nowValue) {
    if (!payload || typeof payload !== "object") return false;
    if (payload.current) return true;
    if (payload.current_weather) return true;
    return false;
  }

  function applyAirQuality(weather, airQuality, options) {
    const source = weather || {};
    const settings = options || {};
    const observation = source.observation
      ? Object.assign({}, source.observation)
      : {
          code: source.code,
          temperature: source.temperature,
          humidity: source.humidity,
          windSpeed: source.windSpeed,
          windGust: source.windGust,
          precipitation: source.precipitation,
          rain: source.rain,
          showers: source.showers,
          snowfall: source.snowfall,
          cloudCover: source.cloudCover,
          visibility: source.visibility,
          uvIndex: source.uvIndex,
          isDay: source.isDay
        };
    if (airQuality !== undefined) observation.airQuality = airQuality || null;
    const cooling = settings.cooling !== undefined
      ? Boolean(settings.cooling)
      : Boolean(source.temperatureTrend && source.temperatureTrend.cooling);
    const analysis = analyzeWeather(observation, {
      cooling,
      airQuality: observation.airQuality || null
    });
    return Object.assign({}, source, {
      kind: analysis.kind,
      condition: analysis.condition,
      label: analysis.label,
      icon: analysis.icon,
      scene: analysis.scene,
      color: analysis.color,
      effects: analysis.effects,
      phenomena: analysis.phenomena,
      phenomenaLabels: analysis.phenomenaLabels,
      isDay: analysis.isDay,
      airQuality: analysis.airQuality,
      observation,
      tips: buildWeatherTips(analysis, cooling)
    });
  }

  function readCache(storage, latitude, longitude, now) {
    if (!storage) return null;
    try {
      const raw = storage.getItem(CACHE_KEY);
      if (!raw) return null;
      const entry = JSON.parse(raw);
      const age = now - Number(entry.ts);
      if (!Number.isFinite(age) || age < 0 || age > CACHE_TTL) return null;
      const sameCoords = Math.abs(Number(entry.latitude) - latitude) < 0.08 && Math.abs(Number(entry.longitude) - longitude) < 0.08;
      if (!sameCoords || !entry.weather) return null;
      if (entry.weather.kind && WEATHER_SCENES[entry.weather.kind]) {
        const cached = Object.assign({}, entry.weather);
        return cached.observation
          ? applyAirQuality(cached, cached.airQuality, { cooling: Boolean(cached.temperatureTrend && cached.temperatureTrend.cooling) })
          : cached;
      }
      return normalizeWeather(entry.weather.current ? entry.weather : { current: entry.weather });
    } catch (_) {
      return null;
    }
  }

  function writeCache(storage, latitude, longitude, weather, now) {
    if (!storage) return;
    try {
      storage.setItem(CACHE_KEY, JSON.stringify({
        ts: now,
        latitude,
        longitude,
        weather
      }));
    } catch (_) {}
  }

  function readAirCache(storage, latitude, longitude, now) {
    if (!storage) return null;
    try {
      const raw = storage.getItem(AIR_CACHE_KEY);
      if (!raw) return null;
      const entry = JSON.parse(raw);
      const age = now - Number(entry.ts);
      if (!Number.isFinite(age) || age < 0 || age > AIR_CACHE_TTL) return null;
      const sameCoords = Math.abs(Number(entry.latitude) - latitude) < 0.08 && Math.abs(Number(entry.longitude) - longitude) < 0.08;
      if (!sameCoords || !entry.airQuality) return null;
      return normalizeAirQuality(entry.airQuality);
    } catch (_) {
      return null;
    }
  }

  function writeAirCache(storage, latitude, longitude, airQuality, now) {
    if (!storage || !airQuality) return;
    try {
      storage.setItem(AIR_CACHE_KEY, JSON.stringify({
        ts: now,
        latitude,
        longitude,
        airQuality
      }));
    } catch (_) {}
  }

  function readAddressCache(storage, latitude, longitude, now) {
    if (!storage) return null;
    try {
      const raw = storage.getItem(ADDRESS_CACHE_KEY);
      if (!raw) return null;
      const entry = JSON.parse(raw);
      const age = now - Number(entry.ts);
      if (!Number.isFinite(age) || age < 0 || age > ADDRESS_CACHE_TTL) return null;
      const sameCoords = Math.abs(Number(entry.latitude) - latitude) < 0.08 && Math.abs(Number(entry.longitude) - longitude) < 0.08;
      if (!sameCoords || !entry.address) return null;
      return normalizeAddress(entry.address);
    } catch (_) {
      return null;
    }
  }

  function writeAddressCache(storage, latitude, longitude, address, now) {
    if (!storage || !address) return;
    try {
      storage.setItem(ADDRESS_CACHE_KEY, JSON.stringify({
        ts: now,
        latitude,
        longitude,
        address
      }));
    } catch (_) {}
  }

  async function fetchWeather(latitude, longitude, options) {
    const settings = options || {};
    const fetchImpl = settings.fetchImpl || global.fetch;
    if (typeof fetchImpl !== "function") throw new Error("fetch_unavailable");
    const url = weatherUrl(latitude, longitude);
    if (!url) throw new Error("coordinates_invalid");
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeout = setTimeout(() => controller && controller.abort(), settings.timeout || WEATHER_TIMEOUT);
    try {
      const response = await fetchImpl(url, { signal: controller ? controller.signal : undefined, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`weather_http_${response.status}`);
      const payload = await response.json();
      return normalizeWeather(payload);
    } finally {
      clearTimeout(timeout);
    }
  }

  async function fetchAirQuality(latitude, longitude, options) {
    const settings = options || {};
    const fetchImpl = settings.fetchImpl || global.fetch;
    if (typeof fetchImpl !== "function") throw new Error("fetch_unavailable");
    const url = airQualityUrl(latitude, longitude);
    if (!url) throw new Error("coordinates_invalid");
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeout = setTimeout(() => controller && controller.abort(), settings.timeout || AIR_TIMEOUT);
    try {
      const response = await fetchImpl(url, { signal: controller ? controller.signal : undefined, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`air_http_${response.status}`);
      const payload = await response.json();
      return normalizeAirQuality(payload);
    } finally {
      clearTimeout(timeout);
    }
  }

  async function fetchAddress(latitude, longitude, options) {
    const settings = options || {};
    const fetchImpl = settings.fetchImpl || global.fetch;
    if (typeof fetchImpl !== "function") throw new Error("fetch_unavailable");
    const url = addressUrl(latitude, longitude);
    if (!url) throw new Error("coordinates_invalid");
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeout = setTimeout(() => controller && controller.abort(), settings.timeout || ADDRESS_TIMEOUT);
    try {
      const response = await fetchImpl(url, { signal: controller ? controller.signal : undefined, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`address_http_${response.status}`);
      const payload = await response.json();
      return normalizeAddress(payload);
    } finally {
      clearTimeout(timeout);
    }
  }

  function createPermissionGate(permissions) {
    return Promise.resolve()
      .then(() => permissions && typeof permissions.query === "function" ? permissions.query({ name: "geolocation" }) : null)
      .then(status => status ? { state: status.state || "prompt", status } : { state: "unsupported", status: null })
      .catch(() => ({ state: "prompt", status: null }));
  }

  function createEngine(options) {
    const settings = options || {};
    const storage = settings.storage !== undefined ? settings.storage : safeSessionStorage();
    const now = settings.now || (() => Date.now());
    const onChange = typeof settings.onChange === "function" ? settings.onChange : () => {};
    const fetchImpl = settings.fetchImpl || global.fetch;
    const geolocation = settings.geolocation !== undefined ? settings.geolocation : global.navigator && global.navigator.geolocation;
    const permissions = settings.permissions !== undefined ? settings.permissions : global.navigator && global.navigator.permissions;
    const forceUnsupported = settings.unsupported === true;

    let state = {
      clock: formatClock(now()),
      date: formatDate(now()),
      timeScene: classifyTime(new Date(now())),
      weather: null,
      weatherStatus: "idle",
      locationStatus: "idle",
      permission: "prompt",
      coords: null,
      address: "",
      addressShort: "",
      addressStatus: "idle",
      lastLocationAt: 0,
      scene: "day",
      label: TIME_SCENES.day.label,
      color: TIME_SCENES.day.color,
      isNight: false,
      effects: ["sun"],
      weatherScene: null,
      tourEnabled: false
    };

    let clockTimer = null;
    let autoRefreshTimer = null;
    let visibilityHandler = null;
    let permissionStatus = null;
    let permissionListenerAttached = false;
    let locatePromise = null;
    let weatherRequestToken = 0;

    function compose() {
      const timeScene = classifyTime(new Date(now()));
      const resolved = resolveScene(timeScene, state.weather ? state.weather.kind : null, Boolean(state.weather), state.weather);
      state = Object.assign({}, state, {
        clock: formatClock(now()),
        date: formatDate(now()),
        timeScene,
        scene: resolved.scene,
        weatherScene: resolved.weatherScene,
        label: resolved.label,
        color: resolved.color,
        isNight: resolved.isNight,
        effects: resolved.effects
      });
      onChange(Object.assign({}, state));
      return Object.assign({}, state);
    }

    function setWeatherUnavailable(locationStatus) {
      state.weather = null;
      state.weatherStatus = "unavailable";
      if (locationStatus) state.locationStatus = locationStatus;
      return compose();
    }

    async function loadAddress(coords) {
      const valid = validateCoordinates(coords.latitude, coords.longitude);
      if (!valid) return null;
      const cached = readAddressCache(storage, valid.latitude, valid.longitude, now());
      if (cached) {
        state.address = cached.full;
        state.addressShort = cached.short;
        state.addressStatus = "ready";
        compose();
        return cached;
      }
      state.address = "";
      state.addressShort = "";
      state.addressStatus = "loading";
      compose();
      try {
        const address = await fetchAddress(valid.latitude, valid.longitude, { fetchImpl, timeout: settings.addressTimeout || ADDRESS_TIMEOUT });
        state.address = address.full;
        state.addressShort = address.short;
        state.addressStatus = "ready";
        writeAddressCache(storage, valid.latitude, valid.longitude, address, now());
        compose();
        return address;
      } catch (_) {
        state.addressStatus = "unavailable";
        compose();
        return null;
      }
    }

    async function loadAirQuality(valid, weather, token) {
      if (!weather || !valid) return null;
      const cachedAir = readAirCache(storage, valid.latitude, valid.longitude, now());
      if (cachedAir) {
        if (token !== weatherRequestToken || state.weather !== weather) return cachedAir;
        const updated = applyAirQuality(weather, cachedAir);
        state.weather = updated;
        writeCache(storage, valid.latitude, valid.longitude, updated, now());
        compose();
        return cachedAir;
      }
      try {
        const airQuality = await fetchAirQuality(valid.latitude, valid.longitude, {
          fetchImpl,
          timeout: settings.airTimeout || AIR_TIMEOUT
        });
        if (!airQuality) return null;
        writeAirCache(storage, valid.latitude, valid.longitude, airQuality, now());
        if (token !== weatherRequestToken || state.weather !== weather) return airQuality;
        const updated = applyAirQuality(weather, airQuality);
        state.weather = updated;
        writeCache(storage, valid.latitude, valid.longitude, updated, now());
        compose();
        return airQuality;
      } catch (_) {
        return null;
      }
    }

    async function loadWeather(coords) {
      const valid = validateCoordinates(coords.latitude, coords.longitude);
      if (!valid) {
        state.locationStatus = "unavailable";
        return setWeatherUnavailable("unavailable");
      }
      const token = ++weatherRequestToken;
      state.coords = valid;
      state.permission = "granted";
      state.locationStatus = "granted";
      state.lastLocationAt = now();
      state.weatherStatus = "loading";
      compose();
      loadAddress(valid);
      const cached = readCache(storage, valid.latitude, valid.longitude, now());
      if (cached) {
        const cachedAir = readAirCache(storage, valid.latitude, valid.longitude, now());
        state.weather = cachedAir ? applyAirQuality(cached, cachedAir) : cached;
        state.weatherStatus = "ready";
        state.locationStatus = "granted";
        compose();
        if (!state.weather.airQuality) loadAirQuality(valid, state.weather, token);
        return Object.assign({}, state);
      }
      try {
        const weather = await fetchWeather(valid.latitude, valid.longitude, { fetchImpl, timeout: settings.weatherTimeout || WEATHER_TIMEOUT });
        if (token !== weatherRequestToken) return Object.assign({}, state);
        state.weather = weather;
        state.weatherStatus = "ready";
        state.locationStatus = "granted";
        writeCache(storage, valid.latitude, valid.longitude, weather, now());
        compose();
        loadAirQuality(valid, weather, token);
        return Object.assign({}, state);
      } catch (_) {
        if (token !== weatherRequestToken) return Object.assign({}, state);
        return setWeatherUnavailable("granted");
      }
    }

    function locate(force) {
      if (locatePromise) return locatePromise;
      if (forceUnsupported) {
        state.locationStatus = "unsupported";
        state.permission = "unsupported";
        return Promise.resolve(setWeatherUnavailable("unsupported"));
      }
      const liveGeo = settings.geolocation !== undefined ? settings.geolocation : global.navigator && global.navigator.geolocation;
      if (!liveGeo || typeof liveGeo.getCurrentPosition !== "function") {
        state.locationStatus = "unsupported";
        state.permission = "unsupported";
        state.weatherStatus = "unavailable";
        return Promise.resolve(setWeatherUnavailable("unsupported"));
      }
      if (state.permission === "denied" && state.locationStatus === "denied" && !force) {
        return Promise.resolve(compose());
      }
      state.locationStatus = "locating";
      state.weatherStatus = "loading";
      compose();
      locatePromise = new Promise(resolve => {
        let settled = false;
        const settle = value => {
          if (settled) return;
          settled = true;
          resolve(value);
        };
        liveGeo.getCurrentPosition(
          position => {
            const coords = position && position.coords ? position.coords : null;
            if (!coords) {
              settle(setWeatherUnavailable("unavailable"));
              return;
            }
            state.permission = "granted";
            state.lastLocationAt = now();
            loadWeather({ latitude: coords.latitude, longitude: coords.longitude }).then(settle);
          },
          error => {
            const code = error && error.code;
            const status = code === 1 ? "denied" : code === 3 ? "timeout" : "unavailable";
            state.permission = status === "denied" ? "denied" : state.permission;
            settle(setWeatherUnavailable(status));
          },
          {
            enableHighAccuracy: false,
            timeout: settings.locationTimeout || LOCATION_TIMEOUT,
            maximumAge: 10 * 60 * 1000
          }
        );
      });
      return locatePromise.finally(() => {
        locatePromise = null;
      });
    }

    async function detectPermission(autoLocate) {
      if (forceUnsupported) {
        state.locationStatus = "unsupported";
        state.permission = "unsupported";
        return compose();
      }
      const liveGeo = settings.geolocation !== undefined ? settings.geolocation : global.navigator && global.navigator.geolocation;
      if (!liveGeo || typeof liveGeo.getCurrentPosition !== "function") {
        state.locationStatus = "unsupported";
        state.permission = "unsupported";
        return compose();
      }
      if (state.permission === "denied" && state.locationStatus === "denied") {
        return compose();
      }
      let permissionState = "prompt";
      if (permissions && typeof permissions.query === "function") {
        try {
          permissionStatus = await permissions.query({ name: "geolocation" });
          permissionState = permissionStatus.state || "prompt";
          if (!permissionListenerAttached && typeof permissionStatus.addEventListener === "function") {
            permissionListenerAttached = true;
            permissionStatus.addEventListener("change", () => {
              state.permission = permissionStatus.state;
              if (permissionStatus.state === "granted") locate();
              else if (permissionStatus.state === "denied") {
                state.locationStatus = "denied";
                setWeatherUnavailable("denied");
              } else {
                state.locationStatus = "prompt";
                compose();
              }
            });
          }
        } catch (_) {
          permissionState = "prompt";
        }
      }
      state.permission = permissionState;
      if (permissionState === "granted") return locate();
      if (permissionState === "denied") {
        if (settings.promptOnDenied && !autoLocate) {
          state.locationStatus = "prompt";
          return compose();
        }
        state.locationStatus = "denied";
        return compose();
      }
      if (autoLocate) {
        state.locationStatus = "locating";
        return locate(false);
      }
      state.locationStatus = "prompt";
      return compose();
    }

    function refreshWeather() {
      if (!state.coords) return Promise.resolve(Object.assign({}, state));
      return loadWeather(state.coords);
    }

    function startClock() {
      if (clockTimer) return;
      clockTimer = setInterval(() => compose(), 1000);
    }

    function startAutoRefresh() {
      if (!autoRefreshTimer && typeof setInterval === "function") {
        autoRefreshTimer = setInterval(() => {
          const hidden = typeof document !== "undefined" && document.hidden;
          if (state.permission === "granted" && !hidden) locate(false);
        }, AUTO_REFRESH_INTERVAL);
      }
      if (!visibilityHandler && typeof document !== "undefined" && typeof document.addEventListener === "function") {
        visibilityHandler = () => {
          if (!document.hidden && state.permission === "granted" && now() - state.lastLocationAt >= AUTO_REFRESH_INTERVAL) locate(false);
        };
        document.addEventListener("visibilitychange", visibilityHandler);
      }
    }

    function stop() {
      if (clockTimer) clearInterval(clockTimer);
      if (autoRefreshTimer) clearInterval(autoRefreshTimer);
      if (visibilityHandler && typeof document !== "undefined" && typeof document.removeEventListener === "function") {
        document.removeEventListener("visibilitychange", visibilityHandler);
      }
      clockTimer = null;
      autoRefreshTimer = null;
      visibilityHandler = null;
    }

    function init() {
      compose();
      startClock();
      startAutoRefresh();
      return detectPermission(true);
    }

    return {
      init,
      locate,
      refreshWeather,
      stop,
      setTourEnabled: value => {
        state.tourEnabled = Boolean(value);
      },
      getState: () => Object.assign({}, state)
    };
  }

  function safeSessionStorage() {
    try {
      return global.sessionStorage;
    } catch (_) {
      return null;
    }
  }

  global.HUAWeather = {
    TIME_SCENES,
    WEATHER_SCENES,
    WEATHER_TIPS,
    classifyTime,
    classifyWeather,
    analyzeWeather,
    detectCooling,
    buildWeatherTips,
    resolveScene,
    formatClock,
    formatDate,
    validateCoordinates,
    weatherUrl,
    airQualityUrl,
    normalizeAirQuality,
    addressUrl,
    normalizeAddress,
    resolveTodayIndex,
    normalizeHourly,
    normalizeDaily,
    normalizeWeather,
    applyAirQuality,
    isWeatherFresh,
    fetchWeather,
    fetchAirQuality,
    fetchAddress,
    createPermissionGate,
    createEngine
  };
})(typeof window !== "undefined" ? window : globalThis);
