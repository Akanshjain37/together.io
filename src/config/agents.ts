export interface PatientAgent {
  id: string;
  name: string;
  agentId: string;
  configFile: string | null;
  description: string;
}

export const PATIENT_AGENTS = {
  helen: {
    id: 'helen',
    agentId: 'agent_0401k1nd95r4efwv1bqnerf42jxq',
    name: 'Helen Grandchild Companion',
    description: 'Companion for Helen (82) with early-moderate Alzheimer\'s, simulating conversations with grandchild Emma (16)',
    configFile: 'Helen_dynamic_vars.json'
  },
  robert: {
    id: 'robert',
    agentId: 'agent_8901k1neen3dezq9d52c5h444zpj',
    name: 'Dr. Medical Companion',
    description: 'Medical companion for Robert (74) with coronary artery disease and heart failure',
    configFile: 'Robert_dynamic_vars.json'
  },
  doctor: {
    id: 'doctor',
    agentId: 'agent_8901k1neen3dezq9d52c5h444zpj',
    name: 'Dr. Medical Companion',
    description: 'General medical professional for consultations with access to medical knowledge base only',
    configFile: 'Doctor_dynamic_vars.json'
  }
};

export const getAgentById = (id: string): PatientAgent | undefined => {
  return PATIENT_AGENTS[id as keyof typeof PATIENT_AGENTS];
};

export const getAgentByAgentId = (agentId: string): PatientAgent | undefined => {
  return Object.values(PATIENT_AGENTS).find(agent => agent.agentId === agentId);
};
