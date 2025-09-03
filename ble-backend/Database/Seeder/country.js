
const mongoose = require("mongoose");
require("dotenv").config();

const fs = require('fs/promises');
const path = require('path');

const Country = require("../Models/country.model");
const { connection } = require("../connection");


// seeder data here 
const data = [];

const init = async (data) => {
    try {
        

        const cwd = process.cwd();
        let countries = await fs.readFile(path.join(cwd, '/data/countries.json'), "utf8");
        console.log('afgan',countries)
        countries = JSON.parse(countries);

        data = countries.map((country) => {
            country.country_id= country.id,
            country.location = {
                type: 'Point',
                coordinates: [country.longitude, country.latitude]
            };

            return country;
        });

        console.log("running seeder !");
        connection();
        Country.deleteMany({}, (error) => {
            if (error) {
                console.log(error);
            }
            else {
                console.log("DONE");
            }
        });
        
        Country.insertMany(data, (error, docs) => {
            if (error) console.log(error);
            else console.log("DB seed complete");
            process.exit();
        });

    } catch (error) {
        console.log("Error seeding DB :: ", error?.message);
        process.exit();
    }
};

init(data);