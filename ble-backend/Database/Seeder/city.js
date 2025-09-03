
const mongoose = require("mongoose");
require("dotenv").config();

const fs = require('fs/promises');
const path = require('path');

const City = require("../Models/City.model");
const { connection } = require("../connection");

// seeder data here 
// const data = [
// 	"city q",
// 	"city e"
// ];




const init = async () => {
	try {
		let files = await fs.readdir(`${path.join(process.cwd(), '/data_chunk')}`)
		console.log("files",files);
		console.log('starting database seed ! \n database:: connecting...');
		connection();
		console.log('database:: connected !');
		console.log('removing old records !');
		City.deleteMany({}, async (error) => {
			if (error) {
				console.log(error);
			} else {
				do {
					let data = await fs.readFile(`${path.join(process.cwd(), `/data_chunk/${files[0]}`)}`, 'utf-8');
					City.insertMany(JSON.parse(data), (error, docs) => {
						if (error) console.log(error);
						else {
							files.shift();
						}
					});

				} while (files.length);
				console.log('added records !');
			}
		});
		
	} catch (error) {
		console.log("Error seeding DB :: ", error?.message);
		process.exit();
	}
};

init();