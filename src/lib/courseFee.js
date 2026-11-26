export function formatCourseFee(value, currency) {
  const code = currency === "PKR" ? "PKR" : "AUD";
  return new Intl.NumberFormat(code === "PKR" ? "en-PK" : "en-AU", {
    style: "currency",
    currency: code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}
