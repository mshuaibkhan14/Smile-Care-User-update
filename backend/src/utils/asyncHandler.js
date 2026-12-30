// Baar baar try-catch likhne se bachne ke liye wrapper function.
// Agar controller/service mein koi error aaye to ye automatic next(err) ko bhej deta hai.
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
