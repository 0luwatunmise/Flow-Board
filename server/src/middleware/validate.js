import BadRequestError from "../errors/bad-request.js";

const validate = (schema) => async (req, res, next) => {
  const result = await schema.safeParse(req.body);

  if (!result.success) {
    throw new BadRequestError(
      result.error.issues.map((issue) => issue.message).join(", "),
    );
  }

  req.body = result.data;
  next()
};

export default validate;
