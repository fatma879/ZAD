import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Service from './models/Service.js';
dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
await User.updateOne({ email: 'admin@zadtravel.com' }, { $set: { name: 'ZAD Admin', email: 'admin@zadtravel.com', password: await bcrypt.hash('Admin123!', 12), role: 'admin' } }, { upsert: true });
if (!await Service.countDocuments()) await Service.insertMany([
 { type:'flight', title:'Tunis to Istanbul', location:'Tunis → Istanbul', description:'A seamless city-to-city journey. Flight details are managed by ZAD.', image:'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80', price:220, currency:'EUR', capacity:1, featured:true },
 { type:'boat', title:'Mediterranean Escape', location:'Tunisian Coast', description:'Discover a relaxing sea journey across the Mediterranean.', image:'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80', price:85, currency:'EUR', capacity:1, featured:true },
 { type:'car', title:'Executive Sedan', location:'Tunis', description:'Comfortable premium rental for your city and coastal adventures.', image:'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80', price:65, currency:'EUR', capacity:1, featured:true },
 { type:'stay', title:'Blue Horizon Suite', location:'Sousse, Tunisia', description:'Bright boutique stay with a refined Mediterranean atmosphere.', image:'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', price:130, currency:'EUR', capacity:2, featured:true }
]);
console.log('Seed complete. Admin: admin@zadtravel.com / Admin123!');
await mongoose.disconnect();
