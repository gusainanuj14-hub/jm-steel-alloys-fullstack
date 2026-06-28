import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { env } from '../config/env';
import Admin from '../models/Admin';
import Category from '../models/Category';
import Product from '../models/Product';
import Industry from '../models/Industry';
import Testimonial from '../models/Testimonial';
import Settings from '../models/Settings';

const categories = [
  { name: 'SS Pipes & Tubes', description: 'Seamless and welded stainless steel pipes and tubes in round, square, and rectangular sections.' },
  { name: 'Pipe Fittings', description: 'Elbows, tees, reducers, stub ends, couplings and caps for industrial piping systems.' },
  { name: 'Flanges', description: 'Weld neck, slip-on, blind, socket weld, and threaded flanges for all pressure ratings.' },
  { name: 'Sheets & Plates', description: 'Stainless steel sheets, plates, perforated sheets, and chequered plates.' },
  { name: 'Fasteners', description: 'Nuts, bolts, washers, studs, and screws in various grades and sizes.' },
  { name: 'Industrial Components', description: 'Plate rings, circles, channels, angles, tri-clover fittings, and specialty alloy components.' },
];

const productsByCategory: Record<string, { name: string; grade: string; items: string[] }> = {
  'SS Pipes & Tubes': {
    name: 'Stainless Steel Pipes & Tubes',
    grade: 'SS 304 / 316 / 316L',
    items: ['Seamless Pipes', 'Welded Pipes', 'Round Tubes', 'Square Tubes', 'Rectangular Tubes'],
  },
  'Pipe Fittings': {
    name: 'Pipe Fittings',
    grade: 'SS 304 / 316',
    items: ['Elbows', 'Tees', 'Reducers', 'Stub Ends', 'Couplings & Caps'],
  },
  Flanges: {
    name: 'Flanges',
    grade: 'ASTM A182 F304/F316',
    items: ['Weld Neck Flanges', 'Slip-On Flanges', 'Blind Flanges', 'Socket Weld Flanges', 'Threaded Flanges'],
  },
  'Sheets & Plates': {
    name: 'Sheets & Plates',
    grade: 'SS 304 / 316 / Duplex',
    items: ['Stainless Steel Sheets', 'Stainless Steel Plates', 'Perforated Sheets', 'Chequered Plates'],
  },
  Fasteners: {
    name: 'Fasteners',
    grade: 'SS / MS / Alloy Steel',
    items: ['Nuts', 'Bolts', 'Washers', 'Studs', 'Screws'],
  },
  'Industrial Components': {
    name: 'Industrial Components',
    grade: 'SS / Copper / Brass / Bronze',
    items: ['Plate Rings & Circles', 'Channels & Angles', 'Tri-Clover Fittings', 'Copper & Brass Washers', 'Phosphor Bronze & Gun Metal'],
  },
};

const industries = [
  { name: 'Oil & Gas', description: 'Reliable products for high-pressure applications and critical pipeline systems.', icon: '🛢️' },
  { name: 'Petrochemical', description: 'Corrosion-resistant solutions for demanding chemical environments.', icon: '🧪' },
  { name: 'Pharmaceutical', description: 'Precision-engineered stainless steel products for hygienic applications.', icon: '💊' },
  { name: 'Food Processing', description: 'Food-grade metal components meeting strict hygiene standards.', icon: '🍽️' },
  { name: 'Power Plants', description: 'Durable products for continuous, high-temperature operations.', icon: '⚡' },
  { name: 'Marine', description: 'Corrosion-resistant materials engineered for marine environments.', icon: '⚓' },
  { name: 'Construction', description: 'Structural and architectural metal solutions for modern projects.', icon: '🏗️' },
  { name: 'Automobile', description: 'High-performance engineering materials for automotive manufacturing.', icon: '🚗' },
];

const testimonials = [
  {
    customerName: 'Rajesh Mehta',
    company: 'Mehta Engineering Works',
    designation: 'Procurement Manager',
    review: 'JM Metal & Alloys has been our go-to supplier for SS pipes and fittings for over 3 years. Consistent quality and on-time delivery every single time.',
    rating: 5,
  },
  {
    customerName: 'Sunita Rao',
    company: 'Konkan Process Equipments',
    designation: 'Operations Head',
    review: 'Excellent product range and very competitive pricing. Their team helped us select the right flange grade for our high-pressure application.',
    rating: 5,
  },
  {
    customerName: 'Arvind Pillai',
    company: 'Pillai Fabricators Pvt. Ltd.',
    designation: 'Director',
    review: 'Reliable pan-India delivery network. We have never faced a delay even during peak season. Highly recommended for industrial metal sourcing.',
    rating: 4,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);
    console.log('[Seed] Connected to MongoDB');

    // ── Admin ──
    const existingAdmin = await Admin.findOne({ username: env.SEED_ADMIN_USERNAME });
    if (!existingAdmin) {
      await Admin.create({
        username: env.SEED_ADMIN_USERNAME,
        email: env.SEED_ADMIN_EMAIL,
        password: env.SEED_ADMIN_PASSWORD,
        role: 'super_admin',
      });
      console.log(`[Seed] Admin created — username: ${env.SEED_ADMIN_USERNAME} password: ${env.SEED_ADMIN_PASSWORD}`);
    } else {
      console.log('[Seed] Admin already exists, skipping');
    }

    // ── Categories ──
    await Category.deleteMany({});
    const createdCategories = await Category.create(categories);
    console.log(`[Seed] Inserted ${createdCategories.length} categories`);

    // ── Products ──
    await Product.deleteMany({});
    const productDocs = createdCategories.map((cat) => {
      const info = productsByCategory[cat.name];
      return {
        name: info.name,
        category: cat._id,
        grade: info.grade,
        description: `${info.name} supplied by JM Metal & Alloys, manufactured to ASTM, ASME, DIN, IS, and JIS standards. Range includes: ${info.items.join(', ')}.`,
        image: '/uploads/products/placeholder.jpg',
        gallery: [],
        specifications: [
          { key: 'Standard', value: 'ASTM / ASME / DIN / IS / JIS' },
          { key: 'Grade', value: info.grade },
          { key: 'Range', value: info.items.join(', ') },
        ],
        featured: true,
      };
    });
    const createdProducts = await Product.create(productDocs);
    console.log(`[Seed] Inserted ${createdProducts.length} products`);

    // ── Industries ──
    await Industry.deleteMany({});
    const createdIndustries = await Industry.insertMany(
      industries.map((i) => ({ ...i, image: '/uploads/industries/placeholder.jpg' }))
    );
    console.log(`[Seed] Inserted ${createdIndustries.length} industries`);

    // ── Testimonials ──
    await Testimonial.deleteMany({});
    const createdTestimonials = await Testimonial.insertMany(
      testimonials.map((t) => ({ ...t, image: '/uploads/testimonials/placeholder.jpg', approved: true }))
    );
    console.log(`[Seed] Inserted ${createdTestimonials.length} testimonials`);

    // ── Settings (singleton) ──
    const existingSettings = await Settings.findOne({ key: 'site' });
    if (!existingSettings) {
      await Settings.create({
        key: 'site',
        site: {
          siteName: 'JM Metal & Alloys',
          tagline: 'Your Trusted Partner in Stainless Steel & Alloy Products',
          phone: '+91 98765 43210',
          whatsapp: '+91 98765 43210',
          email: env.SEED_ADMIN_EMAIL,
          address: '123 Industrial Estate, Andheri East, Mumbai, Maharashtra 400069, India',
          businessHours: 'Mon – Sat, 9:00 AM – 6:00 PM',
        },
        email: {
          adminNotifyEmail: env.ADMIN_NOTIFY_EMAIL || env.SEED_ADMIN_EMAIL,
          sendCustomerConfirmation: true,
          sendAdminNotification: true,
        },
      });
      console.log('[Seed] Default settings created');
    } else {
      console.log('[Seed] Settings already exist, skipping');
    }

    console.log('[Seed] Done.');
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Error:', err);
    process.exit(1);
  }
};

seed();
