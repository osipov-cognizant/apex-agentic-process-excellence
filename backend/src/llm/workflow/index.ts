import { StateGraph } from '@langchain/langgraph';
import { WorkflowState, WorkflowStateAnnotation } from '../types/workflow';
import { discoveryNode } from '../stages/discovery';
import { queueIdentificationNode } from '../stages/queueIdentification';
import { aiInterventionNode } from '../stages/aiIntervention';
import { impactMappingNode } from '../stages/impactMapping';

// Create the workflow graph
export const createWorkflow = () => {
  const workflow = new StateGraph(WorkflowStateAnnotation)
    .addNode("discovery", discoveryNode)
    .addNode("queueIdentification", queueIdentificationNode)
    .addNode("aiIntervention", aiInterventionNode)
    .addNode("impactMapping", impactMappingNode)
    .addEdge("__start__", "discovery")
    .addEdge("discovery", "queueIdentification")
    .addEdge("queueIdentification", "aiIntervention")
    .addEdge("aiIntervention", "impactMapping")
    .addEdge("impactMapping", "__end__");

  return workflow.compile();
};

// Execute the workflow
export const executeWorkflow = async (websiteUrl: string): Promise<WorkflowState> => {
  const graph = createWorkflow();
  
  const initialState: Partial<WorkflowState> = {
    websiteUrl,
    currentDate: new Date().toISOString(),
    errors: []
  };
  
  try {
    const result = await graph.invoke(initialState);
    return result as WorkflowState;
  } catch (error) {
    console.error('Workflow execution failed:', error);
    throw error;
  }
}; 