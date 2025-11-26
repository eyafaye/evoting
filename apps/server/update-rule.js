const prisma = require('../prisma/index');

async function main() {
  const newDescription = `Welcome to eBoto Online Voting System.
By accessing and using this system, you agree to comply with the following rules and regulations:

1. Account Usage
Each user is responsible for securing their own account credentials.
Sharing of username and password is strictly prohibited.
Unauthorized use of another person's account is not allowed.

2. Voting Rights and Process
Each registered voter is entitled to cast one vote per position only.
Once a vote is submitted, it is considered final and cannot be altered.
Voting is allowed only within the official election period as scheduled by the administrators.

3. Confidentiality
All votes are treated as confidential and will not be disclosed to any individual.
Taking screenshots, photos, or recording of the ballot is strictly prohibited.

4. Fairness and Integrity
Any form of cheating, tampering, or manipulation of the system is strictly forbidden.
Voters found violating these rules may face disqualification or disciplinary action as imposed by the election committee.

5. Technical Guidelines
Voters must ensure a stable internet connection before casting their vote.
The system is best accessed using the recommended devices and browsers.
Any technical issues encountered must be immediately reported to the system administrator.

6. Candidate Guidelines
All candidates must be officially endorsed and approved by their respective organizations.
Candidates must submit complete requirements (platforms, pictures, documents) within the deadline set by the election committee.
Any form of false information, inappropriate campaign material, or violation of school policies will result in disqualification.
Campaigning is only allowed during the official campaign period set by the election committee.

7. Election Flow and Conduct
The election period, campaign schedule, and result announcement will strictly follow the timeline approved by the administration.

Voters can only cast their votes during the official voting period.
In case of technical issues, the election committee reserves the right to extend or reschedule the voting period.
Results will only be released once verified and approved by the election administrators.
8. Dispute and Complaints
Any candidate or voter may file an election-related complaint within 24 hours after voting ends.
All disputes will be reviewed and resolved by the election committee.
Decisions made by the election committee are final and binding.`;

  const rules = await prisma.rule.findMany();

  if (rules.length > 0) {
    await prisma.rule.update({
      where: { id: rules[0].id },
      data: { description: newDescription }
    });
    console.log('Rule updated successfully');
  } else {
    console.log('No rule found');
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());