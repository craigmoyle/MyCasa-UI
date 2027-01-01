import batch from './batch.js';
import container from './container.js';
import disks from './disks.js';
import file from './file.js';
import folder from './folder.js';
import sys from './sys.js';
import storage from './storage.js';
import samba from './samba.js';
import users from "./users.js";
import local_storage from "./local_storage.js";

export default {
	// Apps
	container,
	// Files
	file,
	folder,
	batch,
	// Devices
	disks,
	storage,
	samba,
	// System
	sys,
	// User
	users,
	local_storage,
}