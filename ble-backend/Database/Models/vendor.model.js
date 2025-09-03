const { Schema, model } = require("mongoose");

const vendorSchema = new Schema({
  vendor_id: {
    type: String,
  },
  entity_name: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  country: {
    type: Number,
  },
  state: {
    type: Number,
  },
  city: {
    type: Number,
  },
  currency: {
    type: String,
    required: true,
  },
  primary_contact_name: {
    type: String,
    required: true,
  },
  secondary_contact_name: {
    type: String,
  },
  primary_email: {
    type: String,
    sparse: true,
  },
  primary_phone: {
    type: Number,
    sparse: true,
  },
  secondary_phone: {
    type: Number,
    sparse: true,
  },

  secondary_email: {
    type: String,
    sparse: true,
  },
  role: {
    type: Schema.Types.ObjectId,
    ref: "Role",
    required: true,
  },
  billing_address: {
    type: String,
    required: true,
  },
  billing_pin_code: {
    type: String,
  },
  correspondence_address: {
    type: String,
    required: true,
  },
  correspondence_pin_code: {
    type: String,
  },
  bank_name: {
    type: String,
    required: true,
  },
  branch_name: {
    type: String,
    required: true,
  },
  branch_address: {
    type: String,
    required: true,
  },
  account_holder: {
    type: String,
    required: true,
  },
  account_type: {
    type: String,
    required: true,
  },
  account_number: {
    type: Number,
    required: true,
  },

  ifsc_code: {
    type: String,
  },

  org_type: {
    type: Number, // 1 for Pvt. Limited , 2 for Limited , 3 for Partnership(includes LLP) , 4 for Sole Proprietorship, 5 Other
    required: true,
  },

  vehicle_type: [
    {
      type: Schema.Types.ObjectId,
      ref: "Truck",
    },
  ],

  lane: [
    {
      type: Schema.Types.ObjectId,
      ref: "Route",
    },
  ],

  cin_no: {
    type: String,
  },

  swift_code: {
    type: String,
  },

  declaration_confirmation: {
    type: Boolean,
    required: true,
  },

  aggregate_annual_turnover: {
    type: Number,
    required: true,
  },

  msme_no: {
    type: String,
  },

  msme_certificate: {
    type: String,
  },

  cancelled_cheque: {
    type: String,
    required: true,
  },

  pan_name: {
    type: String,
  },

  pan_card_no: {
    type: String,
  },

  pan: {
    type: String,
  },

  gst_no: {
    type: String,
  },

  gst_certificate: {
    type: String,
  },

  incorporation_certificate: {
    type: String,
  },
  contact_person: Number,
  legal_validation: {
    type: Boolean,
    default: false,
  },
  finance_validation: {
    type: Boolean,
    default: false,
  },
  other_org_type: {
    type: String,
  },
  primary_phone_code: {
    type: String,
  },
  sec_phone_code: {
    type: String,
  },
  rejected: {
    type: Boolean,
    default: false,
  },
  rejection_reason: {
    type: String,
  },
  state_name: {
    type: String,
  },
  city_name: {
    type: String,
  },
});

const Vendor = model("Vendor", vendorSchema);
module.exports = Vendor;
