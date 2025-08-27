// Productivity calculation utilities as per technical specification

export interface ProductivityGainMapping {
  'Copilot Agent': number;      // 10%
  'Autonomous Agent': number;   // 40%
  'Robotic Process Automation': number; // 20%
}

export const defaultProductivityGains: ProductivityGainMapping = {
  'Copilot Agent': 0.10,
  'Autonomous Agent': 0.40,
  'Robotic Process Automation': 0.20
};

// Apply softmax to impact percentages so each intervention sums to 100%
export function applySoftmax(impactPercentages: number[]): number[] {
  if (impactPercentages.length === 0) return [];
  
  const max = Math.max(...impactPercentages);
  const exponents = impactPercentages.map(x => Math.exp(x - max));
  const sum = exponents.reduce((a, b) => a + b, 0);
  
  if (sum === 0) return impactPercentages.map(() => 0);
  
  return exponents.map(exp => exp / sum);
}

// Calculate final productivity matrix
export function calculateProductivityMatrix(
  impactAssessments: any[],
  categoryMappings: Record<string, string>,
  customGains?: Partial<ProductivityGainMapping>
): any[] {
  const gains = { ...defaultProductivityGains, ...customGains };
  
  return impactAssessments.map(assessment => {
    const category = categoryMappings[assessment.intervention];
    const productivityGain = gains[category as keyof ProductivityGainMapping] || 0;
    
    // Extract impact percentages and apply softmax
    const rawImpacts = assessment.impactOnQueues.map((queue: any) => queue.impactPercentage || 0);
    const normalizedImpacts = applySoftmax(rawImpacts);
    
    // Calculate final productivity impacts
    const productivityImpacts = normalizedImpacts.map(impact => impact * productivityGain);
    
    return {
      intervention: assessment.intervention,
      category,
      productivityGain,
      impactOnQueues: assessment.impactOnQueues.map((queue: any, index: number) => ({
        queue: queue.queue,
        originalImpact: queue.impactPercentage || 0,
        normalizedImpact: normalizedImpacts[index] * 100,
        productivityImpact: productivityImpacts[index] * 100
      }))
    };
  });
}

// Validate impact assessments structure
export function validateImpactAssessments(assessments: any[]): boolean {
  if (!Array.isArray(assessments)) return false;
  
  return assessments.every(assessment => {
    return assessment.intervention && 
           Array.isArray(assessment.impactOnQueues) &&
           assessment.impactOnQueues.every((queue: any) => 
             typeof queue.impactPercentage === 'number' && queue.queue
           );
  });
}

// Calculate total productivity impact for a company
export function calculateTotalProductivityImpact(productivityMatrix: any[]): number {
  return productivityMatrix.reduce((total, intervention) => {
    const interventionTotal = intervention.impactOnQueues.reduce(
      (sum: number, queue: any) => sum + queue.productivityImpact, 
      0
    );
    return total + interventionTotal;
  }, 0);
} 