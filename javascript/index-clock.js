export function calculateClockAngles(now = new Date()) {
    const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
    const minutes = now.getMinutes();
    const hours = now.getHours();

    return {
        secondsDegrees: ((seconds / 60) * 360) + 90,
        minsDegrees: ((minutes / 60) * 360) + ((seconds / 60) * 6) + 270,
        hourDegrees: ((hours / 12) * 360) + ((minutes / 60) * 30) + 270
    };
}

export function createAnalogClock(clockRoot) {
    if (!clockRoot) {
        return null;
    }

    const secondHand = clockRoot.querySelector('.second-hand');
    const minsHand = clockRoot.querySelector('.min-hand');
    const hourHand = clockRoot.querySelector('.hour-hand');

    if (!secondHand || !minsHand || !hourHand) {
        return null;
    }

    function setDate() {
        const { secondsDegrees, minsDegrees, hourDegrees } = calculateClockAngles(new Date());
        secondHand.style.transform = `rotate(${secondsDegrees}deg)`;
        minsHand.style.transform = `rotate(${minsDegrees}deg)`;
        hourHand.style.transform = `rotate(${hourDegrees}deg)`;
    }

    const intervalId = setInterval(setDate, 1000 / 10);
    setDate();

    return {
        destroy() {
            clearInterval(intervalId);
        }
    };
}

if (document.documentElement.classList.contains('index-page')) {
    const rootClock = document.querySelector('[data-analog-clock]');
    createAnalogClock(rootClock);
}