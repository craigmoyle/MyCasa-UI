/*
 * @LastEditors: zhanghengxin ezreal.zhang@icewhale.org
 * @LastEditTime: 2023/1/3 下午8:51
 * @FilePath: /CasaOS-UI/message_bus.build.js
 * @Description:
 *
 * Copyright (c) 2022 by IceWhale, All Rights Reserved.
 */

const fs = require('fs');
const path = require('path');

const outPath = './build/sysroot/var/lib/casaos/';
const outName = 'ui-message-bus.json';
const registerShellPath = './build/sysroot/etc/casaos/start.d/';
const array = [];

// Parse the event to array
// The event list is an ES module (the app bundles it too).
import('./src/events/message_bus.mjs').then(async ({default: events}) => {
await Promise.all(Object.keys(events).map(async (key) => {
	await events[key]().then(eventObj => {
		eventObj.propertyTypeList = Object.keys(eventObj.properties)
		eventObj.propertyTypeList = eventObj.propertyTypeList.map((key) => {
			return {
				"name": key,
				"discription": "",
				"example": ""
			}
		});
		delete eventObj.properties
		array.push(eventObj);
	});
}));

// Create the output folder
fs.mkdir(outPath, {recursive: true}, (err) => {
	if (err) {
		console.log(err);
	} else {
		// Write the output file
		fs.writeFile(path.join(outPath, outName), JSON.stringify(array, "", "\t"), (err) => {
			if (err) {
				console.log(err);
			} else {
				console.log('The json file has been saved!');
			}
		});
	}
});


// Copy the register shell file to the output folder

fs.mkdir(registerShellPath, {recursive: true}, (err) => {
	if (err) {
		console.log(err);
	} else {
		fs.copyFile('./register-ui-events.sh', path.join(registerShellPath, 'register-ui-events.sh'), (err) => {
			if (err) {
				console.log(err);
			} else {
				console.log('The shell file has been saved!');
			}
		});
	}
});
});
