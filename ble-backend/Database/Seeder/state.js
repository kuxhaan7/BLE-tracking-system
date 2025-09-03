
const mongoose = require("mongoose");
require("dotenv").config();

const State = require("../Models/State.model");
const { connection } = require("../connection");

const path = require('path');
const fs = require('fs/promises');

// seeder data here 
const data = [];

const init = async (data) => {
    try {
        const cwd = process.cwd();
        let states = await fs.readFile(path.join(cwd, '/data/states.json'))
        states = JSON.parse(states);

        data = states.map((state) => {
            if(state.longitude===null||state.latitude===null)
            {
                state.longitude=1;
                state.latitude=1;
            }
            state.state_id= state.id,
            state.location = {
                type: 'Point',
                coordinates: [state.longitude, state.latitude]
            };

            return state;
        });
        console.log("running seeder !");
    
        connection();
        State.deleteMany({},(error) => {
            if (error) { 
                console.log(error);
            } 
            else
            {
                console.log("DONE");
            } 
        });
        console.log("adding seeder record/s !");
        State.insertMany(data, (error, docs) => {
            if (error) console.log(error);
            else console.log ("DB seed complete");
            process.exit();
        });

        console.log("running seeder !");   
    } catch (error) {
        console.log("Error seeding DB :: ", error?.message);
        process.exit();
    } 
};

init(data);