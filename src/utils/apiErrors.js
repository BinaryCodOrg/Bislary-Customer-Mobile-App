export function formatApiErrorMessage(error, fallback = "Something went wrong.") {
  const data = error?.response?.data;

  if (Array.isArray(data?.details) && data.details.length > 0) {
    return data.details.map((item) => item.msg || item.message).filter(Boolean).join(" ");
  }

  if (data?.message) {
    return data.message;
  }

  if (error?.message) {
    return error.message;
  }

  return fallback;
}