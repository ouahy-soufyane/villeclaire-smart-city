import hre from 'hardhat';
import fs from 'node:fs';
const { ethers } = hre;
const Registry = await ethers.getContractFactory('UrbanIssueRegistry');
const registry = await Registry.deploy();
await registry.waitForDeployment();
const address = await registry.getAddress();
fs.writeFileSync('src/contract-address.json', JSON.stringify({ address }, null, 2));
console.log(`UrbanIssueRegistry deployed at ${address}`);

