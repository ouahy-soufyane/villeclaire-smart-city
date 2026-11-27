import { expect } from 'chai';
import hre from 'hardhat';
const { ethers } = hre;

describe('UrbanIssueRegistry', function () {
  async function fixture() {
    const [owner, citizen, agent, team] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory('UrbanIssueRegistry');
    const registry = await Registry.deploy();
    await registry.waitForDeployment();
    return { registry, owner, citizen, agent, team };
  }

  it('creates a public issue and records its creation history/event', async function () {
    const { registry, citizen } = await fixture();
    await expect(registry.connect(citizen).createIssue('StreetLight', 'Avenue Mohammed V', 'Lampadaire en panne', 3))
      .to.emit(registry, 'IssueCreated').withArgs(1, citizen.address, 'Avenue Mohammed V', 3);
    const issue = await registry.getIssue(1);
    expect(issue.reporter).to.equal(citizen.address);
    expect(issue.status).to.equal(0);
    const history = await registry.getHistory(1);
    expect(history).to.have.length(1);
    expect(history[0].actor).to.equal(citizen.address);
  });

  it('rejects invalid priority and empty required fields', async function () {
    const { registry, citizen } = await fixture();
    await expect(registry.connect(citizen).createIssue('Road', 'Place', 'Broken road', 0)).to.be.revertedWith('Priority must be 1-3');
    await expect(registry.connect(citizen).createIssue('', 'Place', 'Broken road', 1)).to.be.revertedWith('Missing fields');
  });

  it('restricts municipal actions to owner and authorized agents', async function () {
    const { registry, citizen, agent, team } = await fixture();
    await registry.connect(citizen).createIssue('Road', 'Centre', 'Pothole', 2);
    await expect(registry.connect(citizen).assignIssue(1, team.address, 'Voirie A', ''))
      .to.be.revertedWith('Not a municipal agent');
    await registry.setAgent(agent.address, true);
    await expect(registry.connect(agent).assignIssue(1, team.address, 'Voirie A', 'Equipe envoyee'))
      .to.emit(registry, 'IssueAssigned').withArgs(1, team.address, 'Voirie A', agent.address);
  });

  it('enforces sequential status transitions and stores comments', async function () {
    const { registry, citizen, team } = await fixture();
    await registry.connect(citizen).createIssue('StreetLight', 'Centre', 'Broken lamp', 3);
    await expect(registry.updateStatus(1, 2, 'Started')).to.be.revertedWith('Invalid status transition');
    await expect(registry.updateStatus(1, 1, 'Assigned')).to.be.revertedWith('Assign a team first');
    await registry.assignIssue(1, team.address, 'Lumiere A', 'Affectee');
    await expect(registry.updateStatus(1, 2, 'Intervention en cours'))
      .to.emit(registry, 'StatusUpdated').withArgs(1, 2, (await ethers.getSigners())[0].address, 'Intervention en cours');
    const history = await registry.getHistory(1);
    expect(history).to.have.length(3);
    expect(history[2].comment).to.equal('Intervention en cours');
  });

  it('rejects unknown issue ids', async function () {
    const { registry } = await fixture();
    await expect(registry.getIssue(99)).to.be.revertedWith('Issue not found');
    await expect(registry.getHistory(99)).to.be.revertedWith('Issue not found');
  });
});
