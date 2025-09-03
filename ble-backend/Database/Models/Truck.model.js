const { Schema, model } = require('mongoose');

const truckSchema = new Schema({
    vehicle_type: { type: String, required: true, unique: true },
    l_feet: { type: Number, required: true },
    b_feet: { type: Number, required: true },
    h_feet: { type: Number, required: true},
    capacity_kgs: { type: Number, required: true},
    cft: {type: Number, required: true},
    cbm: { type: Number, required: true },
    isActive:{type:Boolean},
    created_at: { type: Date },
    updated_at: { type: Date }
});

const Truck = model('Truck', truckSchema);
module.exports = Truck;
