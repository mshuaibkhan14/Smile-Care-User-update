import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { Dentist } from '../models/Dentist.js';
import { Service } from '../models/Service.js';
import { Testimonial } from '../models/Testimonial.js';
import { User } from '../models/User.js';

// Ye data pehle frontend ke src/data/*.js mein hardcoded tha — ab DB mein daal rahe hain
const dentistsData = [
  {
    id: 'dr-ayesha-khan',
    name: 'Dr. Ayesha Khan',
    specialization: 'General & Cosmetic Dentistry',
    experience: '12 years experience',
    photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=600&auto=format&fit=crop',
    schedule: ['Mon', 'Wed', 'Fri'],
    startTime: '18:00',
    endTime: '21:00',
  },
  {
    id: 'dr-bilal-ahmed',
    name: 'Dr. Bilal Ahmed',
    specialization: 'Orthodontist',
    experience: '9 years experience',
    photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=600&auto=format&fit=crop',
    schedule: ['Tue', 'Thu', 'Sat'],
    startTime: '14:00',
    endTime: '17:00',
  },
  {
    id: 'dr-sana-malik',
    name: 'Dr. Sana Malik',
    specialization: 'Pediatric Dentist',
    experience: '7 years experience',
    photo: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?q=80&w=600&auto=format&fit=crop',
    schedule: ['Mon', 'Tue', 'Thu'],
    startTime: '10:00',
    endTime: '13:00',
  },
  {
    id: 'dr-omar-farooq',
    name: 'Dr. Omar Farooq',
    specialization: 'Oral Surgeon & Implants',
    experience: '15 years experience',
    photo: 'https://images.unsplash.com/photo-1622902046580-2b47f47f5471?q=80&w=600&auto=format&fit=crop',
    schedule: ['Wed', 'Fri', 'Sat'],
    startTime: '16:00',
    endTime: '19:00',
  },
];

const servicesData = [
  {
    id: 'general-dentistry',
    title: 'General Dentistry',
    icon: 'tooth',
    shortDesc: 'Routine check-ups, cleanings, and preventive care.',
    longDesc:
      'Regular check-ups and cleanings are the foundation of a healthy smile. Our general dentistry service covers exams, professional cleaning, cavity detection, and personalized preventive plans so small issues never turn into big ones.',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?q=80&w=800&auto=format&fit=crop',
    price: 'From Rs. 1,500',
    features: ['Comprehensive oral exam', 'Professional cleaning', 'Cavity screening', 'Oral hygiene plan'],
    fee: 1500,
  },
  {
    id: 'cosmetic-dentistry',
    title: 'Cosmetic Dentistry',
    icon: 'smile',
    shortDesc: 'Teeth whitening, veneers, and smile makeovers.',
    longDesc:
      'Enhance your natural beauty with treatments designed around how you want to look and feel. From professional whitening to porcelain veneers, we tailor every plan to your smile goals.',
    image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?q=80&w=800&auto=format&fit=crop',
    price: 'From Rs. 8,000',
    features: ['Professional whitening', 'Porcelain veneers', 'Smile design consult', 'Bonding & contouring'],
    fee: 8000,
  },
  {
    id: 'dental-implants',
    title: 'Dental Implants',
    icon: 'tooth-outline',
    shortDesc: 'Permanent solutions for missing teeth.',
    longDesc:
      'Dental implants restore your smile with confidence, functioning and looking just like natural teeth. We guide you through consultation, placement, and aftercare with a focus on long-term comfort.',
    image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?q=80&w=800&auto=format&fit=crop',
    price: 'From Rs. 45,000',
    features: ['Single & multiple implants', 'Bone density assessment', 'Custom crown fitting', 'Long-term aftercare'],
    fee: 45000,
  },
  {
    id: 'orthodontics',
    title: 'Orthodontics',
    icon: 'align',
    shortDesc: 'Braces and aligners for a straighter smile.',
    longDesc:
      'Straighten your smile comfortably with traditional braces or clear aligners. We assess your bite and design a treatment timeline that fits your lifestyle.',
    image: 'https://images.unsplash.com/photo-1601945036365-a4295e91ba13?q=80&w=800&auto=format&fit=crop',
    price: 'From Rs. 60,000',
    features: ['Metal & ceramic braces', 'Clear aligners', 'Bite correction', 'Progress tracking'],
    fee: 60000,
  },
  {
    id: 'root-canal-therapy',
    title: 'Root Canal Therapy',
    icon: 'medical',
    shortDesc: 'Relieve pain and save your natural teeth.',
    longDesc:
      "When decay reaches the tooth's pulp, root canal therapy relieves pain and saves the natural tooth from extraction, using modern techniques for a comfortable procedure.",
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?q=80&w=800&auto=format&fit=crop',
    price: 'From Rs. 12,000',
    features: ['Pain relief focus', 'Single-visit option', 'Digital X-ray diagnosis', 'Crown follow-up'],
    fee: 12000,
  },
  {
    id: 'pediatric-dentistry',
    title: 'Pediatric Dentistry',
    icon: 'child',
    shortDesc: "Specialized care for children's dental health.",
    longDesc:
      'Gentle care for little smiles in a friendly, low-stress environment. We focus on making early dental visits positive experiences that build lifelong habits.',
    image: 'https://images.unsplash.com/photo-1588776814546-ec7dcac54cd5?q=80&w=800&auto=format&fit=crop',
    price: 'From Rs. 1,200',
    features: ['Child-friendly environment', 'Preventive sealants', 'Fluoride treatments', 'Habit counseling'],
    fee: 1200,
  },
];

const testimonialsData = [
  {
    name: 'Fatima R.',
    text: 'The team made a nervous first visit feel completely comfortable. Highly recommend.',
    rating: 5,
  },
  {
    name: 'Hamza S.',
    text: 'Clean, modern clinic and genuinely caring staff. My whole family goes here now.',
    rating: 5,
  },
  {
    name: 'Zainab A.',
    text: 'Booking online was effortless and the appointment ran right on time.',
    rating: 4,
  },
];

// MongoDB mein initial data insert karne wala script
const seedDatabase = async () => {
  await connectDB();

  // Purana catalog data clear karke fresh insert karo (repeated run par duplicate na bane)
  await Dentist.deleteMany();
  await Service.deleteMany();
  await Testimonial.deleteMany();

  await Dentist.insertMany(dentistsData);
  await Service.insertMany(servicesData);
  await Testimonial.insertMany(testimonialsData);

  // Admin account sirf tab banao jab pehle se mojood na ho
  const adminEmail = 'admin@smilecare.com';
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    await User.create({
      uid: 'ADMIN001',
      name: 'SmileCare Admin',
      email: adminEmail,
      phone: '0300-0000000',
      password: hashedPassword,
      role: 'admin',
      isVerified: true,
    });
    console.log(`Admin created: ${adminEmail} / Admin@123`);
  } else {
    console.log(`Admin already exists: ${adminEmail}`);
  }

  console.log('Seed completed: Dentists, Services, Testimonials inserted!');
  process.exit(0);
};

seedDatabase().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
