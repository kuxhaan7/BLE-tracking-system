const { Schema, model } = require("mongoose");

const processSchema = new Schema({
  name: { type: String },
  businessType: { type: String, required: true },
  date: { type: Date, required: true },
  client: {
    type: Schema.Types.ObjectId,
    ref: "Client",
  },
  brand: {
    type: Schema.Types.ObjectId,
    ref: "Brand",
  },
  costcenter: {
    type: Schema.Types.ObjectId,
    ref: "Costcenter",
  },
  zone: {
    type: Schema.Types.ObjectId,
    ref: "Zone",
  },
  projectedInward: { type: String, required: true },
  projectedOutward: { type: String, required: true },
  projectedReturn: { type: String, required: true },
  projectedVas: { type: String, required: true },

  projectedMpInward: { type: String, required: true },
  projectedMpOutward: { type: String, required: true },
  projectedMpReturn: { type: String, required: true },
  projectedMpVas: { type: String, required: true },
  projectedMpTotal: { type: String, required: true },

  receivedInward: { type: String },
  receivedOutward: { type: String },
  receivedReturn: { type: String },
  receivedVas: { type: String },

  processedInward: { type: String },
  processedOutward: { type: String },
  processedReturn: { type: String },
  processedVas: { type: String },

  actualMpInward: { type: String },
  actualMpOutward: { type: String },
  actualMpReturn: { type: String },
  actualMpVas: { type: String },
  actualMpTotal: { type: String },

  summaryInwardReceivedProjection: { type: String },
  summaryInwardProcessedReceived: { type: String },
  summaryOutwardReceivedProjection: { type: String },
  summaryOutwardProcessedReceived: { type: String },

  summaryReturnReceivedProjection: { type: String },
  summaryReturnProcessedReceived: { type: String },
  summaryVasReceivedProjection: { type: String },
  summaryVasProcessedReceived: { type: String },
  summaryMpActualProjected: { type: String },

  completed: { type: Boolean },
  isActive: { type: Boolean },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  created_at: { type: Date },
  updated_at: { type: Date },
});

const Process = model("Process", processSchema);
module.exports = Process;
