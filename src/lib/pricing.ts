export interface PricingConfig {
  weekday: {
    day: { price: number; advance: number };
    night: { price: number; advance: number };
  };
  weekend: {
    day: { price: number; advance: number };
    night: { price: number; advance: number };
  };
}

export const getPricingConfig = (): PricingConfig => {
  return {
    weekday: {
      day: {
        price: parseInt(process.env.WEEKDAY_DAY_PRICE || '700'),
        advance: parseInt(process.env.WEEKDAY_DAY_ADVANCE || '200'),
      },
      night: {
        price: parseInt(process.env.WEEKDAY_NIGHT_PRICE || '900'),
        advance: parseInt(process.env.WEEKDAY_NIGHT_ADVANCE || '250'),
      },
    },
    weekend: {
      day: {
        price: parseInt(process.env.WEEKEND_DAY_PRICE || '800'),
        advance: parseInt(process.env.WEEKEND_DAY_ADVANCE || '250'),
      },
      night: {
        price: parseInt(process.env.WEEKEND_NIGHT_PRICE || '1000'),
        advance: parseInt(process.env.WEEKEND_NIGHT_ADVANCE || '300'),
      },
    },
  };
};

export const isWeekend = (dateString: string): boolean => {
  const date = new Date(dateString);
  const day = date.getDay();
  return day === 0 || day === 6; // Sunday = 0, Saturday = 6
};

export const isDayTime = (hour: number): boolean => {
  const dayStart = parseInt(process.env.DAY_START_HOUR || '6');
  const dayEnd = parseInt(process.env.DAY_END_HOUR || '18');
  return hour >= dayStart && hour < dayEnd;
};

export const getPriceForSlot = (dateString: string, hour: number): { price: number; advance: number } => {
  const pricing = getPricingConfig();
  const weekend = isWeekend(dateString);
  const dayTime = isDayTime(hour);

  if (weekend) {
    return dayTime ? pricing.weekend.day : pricing.weekend.night;
  } else {
    return dayTime ? pricing.weekday.day : pricing.weekday.night;
  }
};

export const calculateBookingPrice = (
  dateString: string,
  startHour: number,
  duration: number
): { totalPrice: number; totalAdvance: number } => {
  let totalPrice = 0;
  let totalAdvance = 0;

  for (let i = 0; i < duration; i++) {
    const hour = (startHour + i) % 24;
    const pricing = getPriceForSlot(dateString, hour);
    totalPrice += pricing.price;
    totalAdvance += pricing.advance;
  }

  return { totalPrice, totalAdvance };
};

export const generateTimeSlots = (dateString: string): Array<{
  time: string;
  hour: number;
  available: boolean;
  price: number;
  advance: number;
  isDayTime: boolean;
}> => {
  const slots = [];
  const pricing = getPricingConfig();
  const weekend = isWeekend(dateString);

  for (let hour = 6; hour < 24; hour++) {
    const dayTime = isDayTime(hour);
    const pricingInfo = weekend
      ? dayTime
        ? pricing.weekend.day
        : pricing.weekend.night
      : dayTime
        ? pricing.weekday.day
        : pricing.weekday.night;

    slots.push({
      time: `${hour.toString().padStart(2, '0')}:00`,
      hour,
      available: true,
      price: pricingInfo.price,
      advance: pricingInfo.advance,
      isDayTime: dayTime,
    });
  }

  // Add early morning slots (midnight to 6 AM)
  for (let hour = 0; hour < 6; hour++) {
    const pricingInfo = weekend ? pricing.weekend.night : pricing.weekday.night;
    slots.push({
      time: `${hour.toString().padStart(2, '0')}:00`,
      hour,
      available: true,
      price: pricingInfo.price,
      advance: pricingInfo.advance,
      isDayTime: false,
    });
  }

  return slots;
};
