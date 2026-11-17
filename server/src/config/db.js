import mongoose from "mongoose";


const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database connected successfully")
  } catch (error) {
    console.log("Error connecting to MongoDB",{error} );
    process.exit(1); //exit with failure
    //process.exit(0) connection successful
  }
};

export default connectDB