// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract UrbanIssueRegistry {
    enum Status { Reported, Assigned, InProgress, Resolved, Closed }

    struct Issue {
        uint256 id;
        string issueType;
        string location;
        string description;
        uint8 priority; // 1 = low, 2 = medium, 3 = high
        address reporter;
        address assignedTeam;
        string teamName;
        Status status;
        uint64 createdAt;
        bool exists;
    }
    struct HistoryEntry {
        uint64 timestamp;
        address actor;
        Status status;
        string action;
        string comment;
        string teamName;
    }

    uint256 public issueCount;
    address public owner;
    mapping(address => bool) public municipalAgents;
    mapping(uint256 => Issue) private issues;
    mapping(uint256 => HistoryEntry[]) private histories;

    event IssueCreated(uint256 indexed id, address indexed reporter, string location, uint8 priority);
    event IssueAssigned(uint256 indexed id, address indexed team, string teamName, address actor);
    event StatusUpdated(uint256 indexed id, Status status, address indexed actor, string comment);
    event AgentUpdated(address indexed agent, bool enabled);

    modifier onlyAgent() { require(msg.sender == owner || municipalAgents[msg.sender], "Not a municipal agent"); _; }
    constructor() { owner = msg.sender; }

    function setAgent(address agent, bool enabled) external {
        require(msg.sender == owner, "Only owner");
        require(agent != address(0), "Invalid agent");
        municipalAgents[agent] = enabled;
        emit AgentUpdated(agent, enabled);
    }

    function createIssue(string calldata issueType, string calldata location, string calldata description, uint8 priority) external returns (uint256 id) {
        require(bytes(issueType).length > 0 && bytes(location).length > 0 && bytes(description).length > 0, "Missing fields");
        require(priority >= 1 && priority <= 3, "Priority must be 1-3");
        id = ++issueCount;
        issues[id] = Issue(id, issueType, location, description, priority, msg.sender, address(0), "", Status.Reported, uint64(block.timestamp), true);
        histories[id].push(HistoryEntry(uint64(block.timestamp), msg.sender, Status.Reported, unicode"Signalement créé", "", ""));
        emit IssueCreated(id, msg.sender, location, priority);
    }

    function getIssue(uint256 id) external view returns (Issue memory) { require(issues[id].exists, "Issue not found"); return issues[id]; }
    function getHistory(uint256 id) external view returns (HistoryEntry[] memory) { require(issues[id].exists, "Issue not found"); return histories[id]; }

    function assignIssue(uint256 id, address team, string calldata teamName, string calldata comment) external onlyAgent {
        Issue storage issue = issues[id]; require(issue.exists, "Issue not found");
        require(issue.status == Status.Reported || issue.status == Status.Assigned, "Cannot assign in current status");
        require(team != address(0) && bytes(teamName).length > 0, "Invalid team");
        issue.assignedTeam = team; issue.teamName = teamName; issue.status = Status.Assigned;
        histories[id].push(HistoryEntry(uint64(block.timestamp), msg.sender, Status.Assigned, unicode"Équipe affectée", comment, teamName));
        emit IssueAssigned(id, team, teamName, msg.sender);
    }

    function updateStatus(uint256 id, Status next, string calldata comment) external onlyAgent {
        Issue storage issue = issues[id]; require(issue.exists, "Issue not found");
        require(uint8(next) == uint8(issue.status) + 1, "Invalid status transition");
        require(issue.status != Status.Reported || issue.assignedTeam != address(0), "Assign a team first");
        issue.status = next;
        histories[id].push(HistoryEntry(uint64(block.timestamp), msg.sender, next, unicode"Statut mis à jour", comment, issue.teamName));
        emit StatusUpdated(id, next, msg.sender, comment);
    }
}
