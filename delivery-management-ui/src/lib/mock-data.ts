import { Skill } from '../models/skill';
// import { Risk } from '@/models/risk';
import { PersonalSkill } from '@/models/personal_skill';


export const mockSkills: Skill[] = [
  {
    _id: '1',
    skillId:"skillId1",
    skillName: "Java",
    skillDesc: "programming language",
    skillCatg: 1
  },
  {
    _id: '2',
    skillId:"skillId2",
    skillName:"React",
    skillDesc:"Pgm software",
    skillCatg: 3
  },
  {
    _id: '3',
    skillId:"skillId3",
    skillName:"php",
    skillDesc:"programming language",
    skillCatg: 4
  },
];

export const mockPresonalSkills: PersonalSkill[] = [
  {    
    _id : "1",
    personnelSkillId:"prSkillId1",
    skillId:"dbc90562-a5bd-4f44-9384-9cb81a03ba19",
    skillName : "Skill One",
    skillExp : 1,
    skillLevel:1,
  },
  {    
    _id : "2",
    personnelSkillId:"prSkillId2",
    skillId:"ca1c3972-6d19-4895-b685-eb1a34e97092",
    skillName : "Skill Two",
    skillExp : 3,
    skillLevel:2,
  },

];


// export const mockRisk: Risk[] = [
//   {
//     id: '1',
//     dateRaised: '2024-12-01',
//     raisedBy: 'Alice',
//     riskType: 'Operational',
//     riskDescription: 'Potential delay in project delivery.',
//     impactLevel: 5,
//     probabilityLevel: 5,
//     riskScore: 8,
//     mitigationAction: 'Increase resource allocation.',
//     owner: 'Project Manager',
//     updateOrComment: 'Mitigation in progress.',
//     dateOfLastComment: '2024-12-05',
//     status: 1,
//   },
//   {
//     id: '2',
//     dateRaised: '2024-11-15',
//     raisedBy: 'Bob',
//     riskType: 'Financial',
//     riskDescription: 'Budget overrun risk.',
//     impactLevel: '4',
//     probabilityLevel: '3',
//     riskScore: 5,
//     mitigationAction: 'Reassess vendor contracts.',
//     owner: 'Finance Team',
//     updateOrComment: 'Review scheduled.',
//     dateOfLastComment: '2024-12-02',
//     status: 'In Progress',
//   },
//   {
//     id: '3',
//     dateRaised: '2024-10-20',
//     raisedBy: 'Charlie',
//     riskType: 'Compliance',
//     riskDescription: 'Non-compliance with regulatory requirements.',
//     impactLevel: '1',
//     probabilityLevel: '2',
//     riskScore: 10,
//     mitigationAction: 'Implement updated policies.',
//     owner: 'Compliance Officer',
//     updateOrComment: 'Policy draft under review.',
//     dateOfLastComment: '2024-11-25',
//     status: 'Open',
//   },
// ];
