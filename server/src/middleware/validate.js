import { BadRequestError } from "../errors/errors.js";

const validate = (schema) => async (req, res, next) => {
  const result = await schema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => {
      const field = issue.path.join(".") || "body";
      return `${field}: ${issue.message}`;
    });

    throw new BadRequestError(
      errors.join(", "),
    );
  }

  req.body = result.data;
  next();
};

export default validate;
