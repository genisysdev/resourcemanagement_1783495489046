import React from 'react';

interface ProjectFormData {
  projectName: string;
  rag: string;
  team: string;
  overview: string;
  currentStatus: string[];
  keyTargetsNextPeriod: string;
  keyAchievements: string;
  issues: string;
  nextMilestone: string;
  isSubmittedStatusReport: boolean;
  isTimesheetSubmittedLastWeek: boolean;
  isTimesheetSubmittedLastMonth: boolean;
  isInvoiceSubmittedLastMonth: boolean;
}

interface ProjectFormProps {
  formData: ProjectFormData;
  onInputChange: (field: keyof ProjectFormData, value: string) => void; // String only for now
}

const ProjectForm: React.FC<ProjectFormProps> = ({ formData, onInputChange }) => {

  if (!formData) {
    return <div className="no-data-message">Error: No form data provided.</div>;
  }

  return (
    <form className="project-form">
      <div className="form-group">
        <label>Project Name:</label>
        <input
          type="text"
          value={formData.projectName || ''}
          onChange={(e) => onInputChange('projectName', e.target.value)}
          className="input-field"
        />
      </div>

      <div className="form-group">
        <label>RAG Status:</label>
        <select
          value={formData.rag || 'GREEN'} // Default to GREEN if undefined
          onChange={(e) => onInputChange('rag', e.target.value)}
          className="input-field"
        >
          <option value="GREEN">GREEN</option>
          <option value="AMBER">AMBER</option>
          <option value="RED">RED</option>
        </select>
      </div>

      <div className="form-group">
        <label>Team:</label>
        <input
          type="text"
          value={formData.team || ''}
          onChange={(e) => onInputChange('team', e.target.value)}
          className="input-field"
        />
      </div>

      <div className="form-group">
        <label>Overview:</label>
        <textarea
          value={formData.overview || ''}
          onChange={(e) => onInputChange('overview', e.target.value)}
          placeholder="Enter overview..."
          className="input-field"
        />
      </div>

      <div className="form-group">
        <label>Current Status:</label>
        <ul className="status-list">
          {formData.currentStatus && formData.currentStatus.length > 0 ? (
            formData.currentStatus.map((item, index) => (
              <li key={index}>{item}</li>
            ))
          ) : (
            <li>No current status items</li>
          )}
        </ul>
      </div>

      <div className="form-group">
        <label>Key Targets Next Period:</label>
        <textarea
          value={formData.keyTargetsNextPeriod || ''}
          onChange={(e) => onInputChange('keyTargetsNextPeriod', e.target.value)}
          placeholder="Enter key targets..."
          className="input-field"
        />
      </div>

      <div className="form-group">
        <label>Key Achievements:</label>
        <textarea
          value={formData.keyAchievements || ''}
          onChange={(e) => onInputChange('keyAchievements', e.target.value)}
          placeholder="Enter key achievements..."
          className="input-field"
        />
      </div>

      <div className="form-group">
        <label>Issues:</label>
        <textarea
          value={formData.issues || ''}
          onChange={(e) => onInputChange('issues', e.target.value)}
          placeholder="Enter issues..."
          className="input-field"
        />
      </div>

      <div className="form-group">
        <label>Next Milestone:</label>
        <input
          type="text"
          value={formData.nextMilestone || ''}
          onChange={(e) => onInputChange('nextMilestone', e.target.value)}
          className="input-field"
        />
      </div>
    </form>
  );
};

export default ProjectForm;