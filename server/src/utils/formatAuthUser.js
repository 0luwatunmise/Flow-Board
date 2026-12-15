// Keep auth responses limited to public user fields.
const formatAuthUser = (user) => ({
  userId: user._id,
  name: user.name,
  email: user.email,
});

export default formatAuthUser;
