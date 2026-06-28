// MongoDB container initialization script.
// Runs once, on first container start, against the database named
// by MONGO_INITDB_DATABASE. Creates an application-level user scoped
// to just this database, separate from the root admin user.

const appDbName = process.env.MONGO_INITDB_DATABASE || 'jm_metal_alloys';

db = db.getSiblingDB(appDbName);

db.createUser({
  user: process.env.MONGO_APP_USERNAME || 'jma_app_user',
  pwd: process.env.MONGO_APP_PASSWORD || 'change_this_password',
  roles: [{ role: 'readWrite', db: appDbName }],
});

// A couple of indexes that matter from day one (slug uniqueness,
// text search) — Mongoose will also (re)create schema-level indexes,
// this just ensures they exist even before the app's first connection.
db.createCollection('products');
db.products.createIndex({ slug: 1 }, { unique: true });
db.products.createIndex({ name: 'text', description: 'text', grade: 'text' });

print(`[mongo-init] Initialized database "${appDbName}" with app user and base indexes.`);
