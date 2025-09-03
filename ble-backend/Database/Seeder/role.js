
const mongoose = require("mongoose");
require("dotenv").config();

const Role = require("../Models/role.model");
const { connection } = require("../connection");

const { IST } = require('../../Helpers/dateTime.helper');


// seeder data here 
const data = [
    {
        role: "SUPER_ADMIN",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 1
    },
    {
        role: "ADMIN",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 2
    },
    {
        role: "SUPER_VISOR",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 3
    },
    {
        role: "WEB_SERVICE",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 4
    },
    {
        role: "VENDOR",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 5

    },
    {
        role: "OPERATION",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 6
    },
    {
        role: "LEGAL",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 7
    },
    {
        role: "FINANCE",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 8
    },
    {
        role: "CUSTOMER",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 9
    },
    {
        role: "TESTER",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 10
    },
    {
        role: "DEVELOPER",
        role_active: true,
        created_at: IST(),
        updated_at: IST(),
        priority: 0
    },
];

const init = async (data) => {
    try {
        console.log("running seeder !");
        connection();
        Role.deleteMany({},(error) => {
            if (error) { 
                console.log(error);
            } 
            else
            {
                console.log("DONE");
            } 
        });
        console.log("adding seeder record/s !");
        Role.insertMany(data, (error, docs) => {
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