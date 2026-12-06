/**
 * تاریخ امروز به وقت تهران، به شکل تاریخ شمسی (YYYY/MM/DD).
 *
 * چرا «وقت تهران»؟ ساعت و منطقهٔ زمانی کامپیوتر ممکن است درست نباشد،
 * ولی کار شرکت و سرور (lib/tehranDate.js) روی وقت تهران است.
 * تهران از ۱۴۰۱ ساعت تابستانی ندارد، پس همیشه UTC+3:30 است.
 */

const jalaliFormatter = new Intl.DateTimeFormat(
    "fa-IR-u-ca-persian-nu-latn",
    {
        timeZone: "Asia/Tehran",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }
);

const clockFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tehran",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
});

export function toPersianDigits(value) {
    return String(value).replace(
        /\d/g,
        (digit) => "۰۱۲۳۴۵۶۷۸۹"[digit]
    );
}

/**
 * { latin: "1405/08/01", persian: "۱۴۰۵/۰۸/۰۱" }
 * فاکتورها با انتخابگر تاریخ ثبت می‌شوند که رقم‌ها را فارسی می‌نویسد؛
 * شکل لاتین فقط برای محکم‌کاری است.
 */
export function getTodayJalali(now = new Date()) {
    const parts = jalaliFormatter.formatToParts(now);

    const get = (type) =>
        parts.find((part) => part.type === type)?.value;

    const latin = `${get("year")}/${get("month")}/${get("day")}`;

    return {
        latin,
        persian: toPersianDigits(latin),
    };
}

/** چند میلی‌ثانیه تا نیمه‌شب بعدی به وقت تهران */
export function msUntilTehranMidnight(now = new Date()) {
    const [hour, minute, second] = clockFormatter
        .format(now)
        .split(":")
        .map(Number);

    const secondsPassed = hour * 3600 + minute * 60 + second;

    return (
        (86400 - secondsPassed) * 1000 - now.getMilliseconds()
    );
}
