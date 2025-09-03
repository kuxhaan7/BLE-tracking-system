
const mongoose = require("mongoose");
require("dotenv").config();

const Truck = require("../Models/Truck.model");
const { connection } = require("../connection");
// seeder data here 
const data = [
    {
      vehicle_type:'Tata Ace',
      l_feet:7.00,
      b_feet:4.80,
      h_feet:4.80,
      capacity_kgs:850,
      cft:161.28,
      cbm:4.567,
      isActive:true
    },
    {
      vehicle_type:'Ashok Leyland Dost',
      l_feet:7.00,
      b_feet:4.80,
      h_feet:4.80,
      capacity_kgs:1000,
      cft:161.28,
      cbm:4.567,
      isActive:true
    },
    {
      vehicle_type:'Mahindra Bolero Pick Up',
      l_feet:8.00,
      b_feet:4.80,
      h_feet:4.80,
      capacity_kgs:1500,
      cft:184.32,
      cbm:5.219,
      isActive:true
    },
    {
      vehicle_type:'Tata 407',
      l_feet:9.00,
      b_feet:5.50,
      h_feet:5.00,
      capacity_kgs:2500,
      cft:247.50,
      cbm:7.008,
      isActive:true
    },
    {
      vehicle_type:'Eicher 14 Feet',
      l_feet:14.00,
      b_feet:6.00,
      h_feet:5.50,
      capacity_kgs:4000,
      cft:462.00,
      cbm:13.082,
      isActive:true
    },
    {
      vehicle_type:'Eicher 17 Feet	',
      l_feet:17.00,
      b_feet:6.00,
      h_feet:6.00,
      capacity_kgs:5000,
      cft:612.00,
      cbm:17.330,
      isActive:true
    },
    {
      vehicle_type:'Eicher 19 Feet',
      l_feet:19.00,
      b_feet:7.00,
      h_feet:6.00,
      capacity_kgs:9000,
      cft:798.00,
      cbm:22.597,
      isActive:true
    },
    {
      vehicle_type:'Tata 22 Feet',
      l_feet:22.00,
      b_feet:7.50,
      h_feet:6.00,
      capacity_kgs:10000,
      cft:990.00,
      cbm:28.034,
      isActive:true
    },
    {
      vehicle_type:'Tata Truck (6 Tyre)',
      l_feet:17.50,
      b_feet:7.00,
      h_feet:6.00,
      capacity_kgs:9000,
      cft:735.00,
      cbm:20.813,
      isActive:true
    },
    {
      vehicle_type:'Taurus 16 T (10 Tyre)',
      l_feet:21.00,
      b_feet:7.20,
      h_feet:6.00,
      capacity_kgs:16000,
      cft:907.20,
      cbm:25.689,
      isActive:true
    },
    {
      vehicle_type:'Taurus 21 T (12 Tyre)',
      l_feet:24.00,
      b_feet:7.30,
      h_feet:6.00,
      capacity_kgs:21000,
      cft:1051.20,
      cbm:29.767,
      isActive:true
    },
    {
      vehicle_type:'Taurus 25 T (14 Tyre)',
      l_feet:28.00,
      b_feet:7.80,
      h_feet:7.00,
      capacity_kgs:25000,
      cft:1528.80,
      cbm:43.291,
      isActive:true
    },
    {
      vehicle_type:'Container 20 Ft',
      l_feet:20.00,
      b_feet:8.00,
      h_feet:7.00,
      capacity_kgs:25000,
      cft:1528.80,
      cbm:43.291,
      isActive:true
    },
    {
      vehicle_type:'Container 32 Ft Sxl',
      l_feet:32.00,
      b_feet:8.00,
      h_feet:8.00,
      capacity_kgs:7000,
      cft: 2048.00,
      cbm:57.993,
      isActive:true
    },
    {
      vehicle_type:'Container 32 Ft Mxl',
      l_feet:32.00,
      b_feet:8.00,
      h_feet:8.00,
      capacity_kgs:14000,
      cft: 2048.00,
      cbm:57.993,
      isActive:true
    },
    {
      vehicle_type:'Container 32 Ft Sxl / Mxl Hq',
      l_feet:32.00,
      b_feet:8.00,
      h_feet:10.00,
      capacity_kgs:14000,
      cft: 2560.00,
      cbm:72.491,
      isActive:true
    },
    {
      vehicle_type:'20 Feet Open All Side (Odc)',
      l_feet:20.00,
      b_feet:8.00,
      h_feet:6.00,
      capacity_kgs:7000,
      cft: 960.00,
      cbm:27.184,
      isActive:true
    },
    {
      vehicle_type:'28 Feet Open-Trailor Jcb Odc',
      l_feet:28.00,
      b_feet:8.00,
      h_feet:12.00,
      capacity_kgs:8000,
      cft: 2688.00,
      cbm:76.116,
      isActive:true
    },
    {
      vehicle_type:'32 Feet Open-Trailor Odc',
      l_feet:32.00,
      b_feet:8.00,
      h_feet:12.00,
      capacity_kgs:25000,
      cft: 3072.00,
      cbm:86.989,
      isActive:true
    },
    {
      vehicle_type:'40 Feet Open-Trailor Odc',
      l_feet:40.00,
      b_feet:8.00,
      h_feet:12.00,
      capacity_kgs:32000,
      cft: 3840.00,
      cbm:108.737,
      isActive:true
    },
    
    
];

const init = async (data) => {
    try {
      connection();
      console.log("DB conected !");
      Truck.deleteMany({},(error) => {
          if (error) { 
              console.log(error);
          } 
          else
          { 
            console.log("running seeder !");
            console.log("adding seeder record/s !");
            Truck.insertMany(data, (error, docs) => {
              if (error) console.log(error);
              else console.log("DB seed complete");
              process.exit();
            });
          } 
      });
    } catch (error) {
        console.log("Error seeding DB :: ", error?.message);
        process.exit();
    } 
};

init(data);