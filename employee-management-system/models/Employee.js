const mongoose = require('mongoose');

const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Sales',
  'Human Resources',
  'Finance',
  'Operations',
  'Customer Support',
  'Legal',
];

const STATUSES = ['Active', 'On Leave', 'Terminated'];

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Employee name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^[+]?[0-9\s\-()]{7,20}$/, 'Please provide a valid phone number'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: {
        values: DEPARTMENTS,
        message: '{VALUE} is not a supported department',
      },
    },
    position: {
      type: String,
      required: [true, 'Position is required'],
      trim: true,
      maxlength: [100, 'Position cannot exceed 100 characters'],
    },
    salary: {
      type: Number,
      required: [true, 'Salary is required'],
      min: [0, 'Salary cannot be negative'],
      max: [10000000, 'Salary value seems unrealistic'],
    },
    joiningDate: {
      type: Date,
      required: [true, 'Joining date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: '{VALUE} is not a valid status',
      },
      default: 'Active',
    },
    profileImage: {
      type: String,
      default: '', // stores a URL / path; frontend falls back to initials avatar
    },
  },
  {
    timestamps: true, // adds createdAt (Created Date) and updatedAt (Updated Date) automatically
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for fast lookup, search and filtering
employeeSchema.index({ email: 1 }, { unique: true });
employeeSchema.index({ name: 'text', position: 'text', email: 'text' });
employeeSchema.index({ department: 1 });
employeeSchema.index({ status: 1 });
employeeSchema.index({ createdAt: -1 });

// Virtual: years of service (computed, not stored)
employeeSchema.virtual('yearsOfService').get(function () {
  if (!this.joiningDate) return 0;
  const diffMs = Date.now() - new Date(this.joiningDate).getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365.25)));
});

employeeSchema.statics.DEPARTMENTS = DEPARTMENTS;
employeeSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model('Employee', employeeSchema);
