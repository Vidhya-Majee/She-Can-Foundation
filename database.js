require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/she_can_foundation';

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected successfully.');
    seedAdminUser();
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });

// Schema Definitions
const SubmissionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  interest: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Reviewed', 'Shortlisted'], default: 'Pending' },
  created_at: { type: Date, default: Date.now }
});

const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true }
});

const Submission = mongoose.model('Submission', SubmissionSchema);
const User = mongoose.model('User', UserSchema);

// Seed function
async function seedAdminUser() {
  try {
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    const adminExists = await User.findOne({ username: adminUsername });
    if (!adminExists) {
      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(adminPassword, salt);
      await new User({
        username: adminUsername,
        password: hashedPassword
      }).save();
      console.log(`Admin user successfully seeded (${adminUsername}).`);
    }
  } catch (err) {
    console.error('Error seeding admin user:', err);
  }
}

// Database Interface implementations
async function addSubmission({ name, email, interest, message }) {
  const newSubmission = new Submission({
    name,
    email,
    interest,
    message
  });
  const saved = await newSubmission.save();
  return {
    id: saved._id.toString(),
    name: saved.name,
    email: saved.email,
    interest: saved.interest,
    message: saved.message,
    status: saved.status,
    created_at: saved.created_at
  };
}

async function getSubmissions() {
  const list = await Submission.find().sort({ created_at: -1 }).lean();
  return list.map(item => ({
    id: item._id.toString(),
    name: item.name,
    email: item.email,
    interest: item.interest,
    message: item.message,
    status: item.status,
    created_at: item.created_at
  }));
}

async function updateSubmissionStatus(id, status) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return false;
  }
  const result = await Submission.findByIdAndUpdate(id, { status });
  return !!result;
}

async function deleteSubmission(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return false;
  }
  const result = await Submission.findByIdAndDelete(id);
  return !!result;
}

async function getUser(username) {
  const user = await User.findOne({ username }).lean();
  if (user) {
    return {
      id: user._id.toString(),
      username: user.username,
      password: user.password
    };
  }
  return null;
}

async function getStats() {
  const total = await Submission.countDocuments();
  const pending = await Submission.countDocuments({ status: 'Pending' });
  const reviewed = await Submission.countDocuments({ status: 'Reviewed' });
  const shortlisted = await Submission.countDocuments({ status: 'Shortlisted' });

  // Group by interest using mongo aggregation
  const groups = await Submission.aggregate([
    { $group: { _id: "$interest", count: { $sum: 1 } } }
  ]);

  const interestGroups = {};
  groups.forEach(g => {
    if (g._id) interestGroups[g._id] = g.count;
  });

  return {
    total,
    pending,
    reviewed,
    shortlisted,
    interests: interestGroups
  };
}

module.exports = {
  addSubmission,
  getSubmissions,
  updateSubmissionStatus,
  deleteSubmission,
  getUser,
  getStats,
  getDbType: () => 'mongodb'
};
