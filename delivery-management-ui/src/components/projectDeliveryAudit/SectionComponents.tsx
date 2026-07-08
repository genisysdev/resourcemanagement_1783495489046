import { useState } from 'react';
import { Select, Tooltip, Collapse } from 'antd';
import { ProjectDeliveryData } from '@/models/delivery-management/delivery';
import TextArea from 'antd/es/input/TextArea';
const { Panel } = Collapse;

const { Option } = Select;

const SectionComponent = () => {
    // const [checkedItems, setCheckedItems] = useState<string[]>([]);

    const items: ProjectDeliveryData | undefined = {
        prjCode: "2025-020",
        deliveryDetails: {
            scope: {
                quality: 2,
                remarks: "Something Great is happening",
                checklist: {
                    "1": { description: "Jira backlog aligned.", isChecked: true },
                    "2": { description: "Sprints goals met", isChecked: true },
                    "3": { description: "CR log validated.", isChecked: true }
                },
                colors: {
                    green: "All committed sprint/backlog items delivered or on track. No unapproved scope changes.",
                    amber: "Minor deviation; change request raised or being evaluated.",
                    red: "Major scope deviation without approval. Unclear requirements."
                },
                selectedColor: 'none'
            },
            schedule: {
                quality: 2,
                remarks: "Something Great",
                checklist: {
                    "1": { description: "Velocity Chart", isChecked: false },
                    "2": { description: "Burn-down Chart", isChecked: true },
                    "3": { description: "Planned vs Actual delivery", isChecked: true }
                },
                colors: {
                    green: "All sprints/milestones on time. No slippage.",
                    amber: "<10% delay; recovery plan in place.",
                    red: ">10% delay; missed major release/sprint."
                },
                selectedColor: 'none'
            },
            resources: {
                quality: 2,
                remarks: "Something Great",
                checklist: {
                    "1": { description: "Resource Planner", isChecked: false },
                    "2": { description: "Attrition Tracker", isChecked: true },
                    "3": { description: "Hiring/Escalation actions reviewed", isChecked: true }
                },
                colors: {
                    green: "All roles staffed; <5% attrition; no skill gaps.",
                    amber: "Some gaps; short-term workaround applied.",
                    red: "Key roles unfilled or high attrition affecting work."
                },
                selectedColor: 'none'
            },
            quality: {
                quality: 2,
                remarks: "Something Great",
                checklist: {
                    "1": { description: "Defect Report.", isChecked: false },
                    "2": { description: "Code Review logs (e.g., GitHub, ADO)", isChecked: true },
                    "3": { description: "SonarQube report.", isChecked: true },
                    "4": { description: "Test coverage & automation status.", isChecked: false }
                },
                colors: {
                    green: "0 critical/high bugs in UAT/Prod~Unit test coverage > 80%~100% code review completion~Automated tests pass~SonarQube score A/B",
                    amber: "1–2 high severity bugs~Code review/test coverage < 80%~Some failed test cases",
                    red: ">2 critical bugs~Low test coverage~Build failures or poor code quality"
                },
                selectedColor: 'none'
            },
            devops: {
                quality: 2,
                remarks: "Something Great",
                checklist: {
                    "1": { description: "Jenkins/Azure DevOps logs.", isChecked: false },
                    "2": { description: "Deployment history.", isChecked: true },
                    "3": { description: "Release Notes.", isChecked: true }
                },
                colors: {
                    green: "Successful build & deploy~CI pipeline stable~No release rollback",
                    amber: "Minor issues in builds or delays in deployment",
                    red: "Frequent pipeline failures, manual deployment, rollback incidents"
                },
                selectedColor: 'none'
            },
            risks: {
                quality: 2,
                remarks: "Something Great",
                checklist: {
                    "1": { description: "Risk register", isChecked: false },
                    "2": { description: "Mitigation plan", isChecked: true },
                    "3": { description: "Risk review cadence evidence", isChecked: true }
                },
                colors: {
                    green: "No active high risks; mitigation in place.",
                    amber: "1–2 moderate risks being monitored.",
                    red: "Unmitigated high risk(s); possible project impact."
                },
                selectedColor: 'none'
            },
            issues: {
                quality: 2,
                remarks: "Something Great",
                checklist: {
                    "1": { description: "Issue tracker", isChecked: false },
                    "2": { description: "RCA documentation", isChecked: true },
                    "3": { description: "Escalation reports", isChecked: true }
                },
                colors: {
                    green: "0 open critical issues blocking work.",
                    amber: "1–2 issues; workaround or fix in progress.",
                    red: ">2 unresolved, impacting milestones."
                },
                selectedColor: 'none'
            },
            customerAppreciation: {
                quality: 2,
                remarks: "Something Great",
                checklist: {
                    "1": { description: "NPS results", isChecked: false },
                    "2": { description: "Email/meeting notes", isChecked: true },
                    "3": { description: "No open complaints logged", isChecked: true }
                },
                colors: {
                    green: "Positive stakeholder feedback~NPS > 8~Email or verbal praise recorded",
                    amber: "Neutral; no praise or complaints",
                    red: "Negative feedback, dissatisfaction, or escalation"
                },
                selectedColor: 'none'
            }
        },
        isExists: false
    };

    // const [deliverDetails, setDeliveryDetails] = useState<ProjectDeliveryData>(items);
    const [deliverDetailsSection, setDeliveryDetailsSection] = useState<ProjectDeliveryData['deliveryDetails']>(items.deliveryDetails);

     const handleChange = (sectionName: string, value: string) => {
        console.log('value and colour', sectionName, value)
        setDeliveryDetailsSection(prev => ({
            ...prev,
            [sectionName]: {
                ...prev[sectionName],
                selectedColor: value as "none" | "green" | "amber" | "red" | undefined
            }
        }));
    }

    // const onCheckboxChange = (checked: boolean, label: string) => {
    //     setCheckedItems((prev) =>
    //         checked ? [...prev, label] : prev.filter((item) => item !== label)
    //     );
    // };

    return (
        <>

            <Collapse accordion>
                {Object.entries(deliverDetailsSection).map(([sectionName, section]) => (
                    <Panel header={sectionName.toUpperCase()} key={sectionName} style={{ backgroundColor: section.selectedColor === 'green' ? '#e6f7e6' : section.selectedColor === 'amber' ? '#fffbe6' : section.selectedColor === 'red' ? '#ffe6e6' : undefined }}
         >
                        <div className="flex w-full">
                            {/* Left Column: Scope + Remarks */}
                            <div className="w-1/2 pr-4">
                                <label className="font-semibold">Status Color</label>
                                <Select placeholder="Select color" style={{ width: '100%', marginBottom: 12 }} onChange={(value) => handleChange(sectionName, value)}>
                                    {Object.entries(section.colors).map(([colorKey, description]) => (
                                        <Option key={colorKey} value={colorKey}>
                                            <Tooltip title={description} placement='right'>
                                                <span style={{ textTransform: 'capitalize' }}>{colorKey}</span>
                                            </Tooltip>
                                        </Option>
                                    ))}
                                </Select>


                                <label>Remarks:</label>
                                <TextArea
                                    value={section.remarks}
                                    autoSize={{ minRows: 3 }}
                                    style={{ marginTop: 8 }}
                                />
                            </div>

                            {/* Right Column: Checklist */}
                            <div className="w-1/2">
                                <label>Checklist:</label>
                                <div style={{ marginTop: 5 }}>
                                    <ul>
                                        {Object.entries(section.checklist).map(([key, item]) => (
                                            <li key={key}>
                                                <label>
                                                    <input
                                                        type="checkbox"
                                                        checked={item.isChecked}
                                                        onChange={() => {
                                                            // handle toggle here
                                                        }}
                                                    />
                                                    {item.description}
                                                </label>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </Panel>
                ))}
            </Collapse>
        </>
    );
};

export default SectionComponent;
