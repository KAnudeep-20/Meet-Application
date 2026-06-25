import dotenv from "dotenv";
dotenv.config();

import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import mongoose from "mongoose";
import bcrypt from "bcryptjs";


// Models
import User from "../models/User.js";
import Connection from "../models/Connection.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

const MOCK_PROFILES = [
  {
    email: "anudeep@meet.com",
    password: "password123",
    personalInfo: {
      name: "Kandukoori Anudeep",
      dob: "1998-08-24",
      age: 27,
      gender: "Male"
    },
    profile_pic: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5TetGS4XUVcb7yxck_0qyEvnMXXibVYUGNw&s",
    gallery: [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5TetGS4XUVcb7yxck_0qyEvnMXXibVYUGNw&s",
      "https://media.easy-peasy.ai/5ceb444a-efbb-4f76-8b88-14071871f0f0/92c3f371-6846-45ce-9a8f-39fbc62372e1.png"
    ],
    about: "Looking to connect with like-minded souls. Coffee enthusiast, techie, and outdoor adventurer.",
    occupation: {
      jobTitle: "Software Engineer Intern",
      company: "Tech Solutions"
    },
    location: {
      city: "Hyderabad",
      state: "Telangana",
      country: "India"
    },
    lifestyle: {
      smoking: "No",
      drinking: "Socially",
      drugs: "No",
      diet: "Non-Vegetarian",
      exercise: "Active",
      pets: "Dogs"
    },
    interests: ["Coding", "Coffee", "Hiking", "Photography", "Gaming"],
    profileCompleted: true
  },
  {
    email: "rahul@meet.com",
    password: "password123",
    personalInfo: {
      name: "Rahul Sharma",
      dob: "1996-11-15",
      age: 29,
      gender: "Male"
    },
    profile_pic: "https://media.easy-peasy.ai/5ceb444a-efbb-4f76-8b88-14071871f0f0/92c3f371-6846-45ce-9a8f-39fbc62372e1.png",
    gallery: [
      "https://media.easy-peasy.ai/5ceb444a-efbb-4f76-8b88-14071871f0f0/92c3f371-6846-45ce-9a8f-39fbc62372e1.png"
    ],
    about: "Let's Connect and Grow Together. Passionate about reading and personal growth.",
    occupation: {
      jobTitle: "Product Manager",
      company: "Innovate Corp"
    },
    location: {
      city: "Mumbai",
      state: "Maharashtra",
      country: "India"
    },
    lifestyle: {
      smoking: "No",
      drinking: "No",
      drugs: "No",
      diet: "Vegetarian",
      exercise: "Moderate",
      pets: "None"
    },
    interests: ["Reading", "Public Speaking", "Networking", "Chess"],
    profileCompleted: true
  },
  {
    email: "priya@meet.com",
    password: "password123",
    personalInfo: {
      name: "Priya Reddy",
      dob: "1999-05-20",
      age: 27,
      gender: "Female"
    },
    profile_pic: "https://imgcdn.stablediffusionweb.com/2024/11/24/2506dc2c-ab6e-4cde-9ce4-b52d06500add.jpg",
    gallery: [
      "https://imgcdn.stablediffusionweb.com/2024/11/24/2506dc2c-ab6e-4cde-9ce4-b52d06500add.jpg"
    ],
    about: "Coffee, Code, Repeat. Love exploring remote places and working from cafes.",
    occupation: {
      jobTitle: "Frontend Architect",
      company: "Design Studio"
    },
    location: {
      city: "Bengaluru",
      state: "Karnataka",
      country: "India"
    },
    lifestyle: {
      smoking: "No",
      drinking: "Socially",
      drugs: "No",
      diet: "Flexitarian",
      exercise: "Daily runs",
      pets: "Cats"
    },
    interests: ["Coding", "Coffee", "Travel", "UI/UX"],
    profileCompleted: true
  },
  {
    email: "arjun@meet.com",
    password: "password123",
    personalInfo: {
      name: "Arjun Verma",
      dob: "1997-03-10",
      age: 29,
      gender: "Male"
    },
    profile_pic: "https://img.magnific.com/free-photo/cartoon-man-wearing-glasses_23-2151136784.jpg?semt=ais_hybrid&w=740&q=80",
    gallery: [
      "https://img.magnific.com/free-photo/cartoon-man-wearing-glasses_23-2151136784.jpg?semt=ais_hybrid&w=740&q=80"
    ],
    about: "Just Another Human On The Internet. Enjoys deep conversations and good music.",
    occupation: {
      jobTitle: "Data Scientist",
      company: "Analytics LLC"
    },
    location: {
      city: "Delhi",
      state: "NCR",
      country: "India"
    },
    lifestyle: {
      smoking: "Socially",
      drinking: "Regularly",
      drugs: "No",
      diet: "Non-Vegetarian",
      exercise: "None",
      pets: "Dogs"
    },
    interests: ["Music", "Podcasts", "Machine Learning", "Movies"],
    profileCompleted: true
  },
  {
    email: "sneha@meet.com",
    password: "password123",
    personalInfo: {
      name: "Sneha Patel",
      dob: "1995-12-05",
      age: 30,
      gender: "Female"
    },
    profile_pic: "https://img.magnific.com/free-photo/portrait-futuristic-female-humanoid-with-advanced-technology_23-2151666336.jpg?semt=ais_hybrid&w=740&q=80",
    gallery: [
      "https://img.magnific.com/free-photo/portrait-futuristic-female-humanoid-with-advanced-technology_23-2151666336.jpg?semt=ais_hybrid&w=740&q=80"
    ],
    about: "Sharing My Journey Through Life. Believer in minimal living and yoga practitioner.",
    occupation: {
      jobTitle: "Yoga Therapist",
      company: "Wellness Center"
    },
    location: {
      city: "Ahmedabad",
      state: "Gujarat",
      country: "India"
    },
    lifestyle: {
      smoking: "No",
      drinking: "No",
      drugs: "No",
      diet: "Vegan",
      exercise: "Yoga",
      pets: "Birds"
    },
    interests: ["Yoga", "Meditation", "Gardening", "Vegan Cooking"],
    profileCompleted: true
  },
  {
    email: "vikram@meet.com",
    password: "password123",
    personalInfo: {
      name: "Vikram Singh",
      dob: "1994-07-18",
      age: 31,
      gender: "Male"
    },
    profile_pic: "https://static.getimg.ai/media/67977af53f07e74752592460_img-sO26vxOr0u3Lcm40klYwO%20(1).webp",
    gallery: [
      "https://static.getimg.ai/media/67977af53f07e74752592460_img-sO26vxOr0u3Lcm40klYwO%20(1).webp"
    ],
    about: "Making Memories & Meaningful Connections. Love road trips and acoustic guitar.",
    occupation: {
      jobTitle: "Musician",
      company: "Self Employed"
    },
    location: {
      city: "Chandigarh",
      state: "Punjab",
      country: "India"
    },
    lifestyle: {
      smoking: "No",
      drinking: "Socially",
      drugs: "No",
      diet: "Vegetarian",
      exercise: "Gym",
      pets: "Cats"
    },
    interests: ["Guitar", "Singing", "Roadtrips", "Cycling"],
    profileCompleted: true
  }
];

const seedDatabase = async () => {
    try {
        console.log("🔥 SEED SCRIPT STARTED");

        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB Connected");

        // Clear old data
        await User.deleteMany({});
        await Connection.deleteMany({});
        await Conversation.deleteMany({});
        await Message.deleteMany({});
        console.log("Old collections cleared");

        // Hash passwords and insert mock users
        const salt = await bcrypt.genSalt(10);
        const usersToCreate = [];

        for (const profile of MOCK_PROFILES) {
            const hashedPassword = await bcrypt.hash(profile.password, salt);
            usersToCreate.push({
                ...profile,
                password: hashedPassword
            });
        }

        const seededUsers = await User.insertMany(usersToCreate);
        console.log(`Seeded ${seededUsers.length} mock users successfully.`);

        // Seed some initial friendly connections between user 0 (Anudeep) and others
        const anudeep = seededUsers.find(u => u.email === "anudeep@meet.com");
        const rahul = seededUsers.find(u => u.email === "rahul@meet.com");
        const priya = seededUsers.find(u => u.email === "priya@meet.com");

        if (anudeep && rahul && priya) {
            await Connection.create([
                { senderId: anudeep._id, receiverId: rahul._id, status: "accepted" },
                { senderId: priya._id, receiverId: anudeep._id, status: "accepted" }
            ]);
            console.log("Seeded initial accepted connections (Anudeep <-> Rahul, Priya <-> Anudeep)");
        }

        console.log("Database seeded successfully");
        process.exit(0);
    } catch (error) {
        console.error("Seed error:", error);
        process.exit(1);
    }
};

seedDatabase();
