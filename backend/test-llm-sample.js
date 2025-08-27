#!/usr/bin/env node

/**
 * Test script to reproduce the sample business use case
 * This script tests the Pearson VUE analysis pipeline
 */

const BASE_URL = 'http://localhost:3000';

async function testSampleUseCase() {
  console.log('🚀 Testing Customer Support AI Analysis Pipeline');
  console.log('📊 Sample Business Use Case: Pearson VUE Analysis\n');

  try {
    // Test the full pipeline
    console.log('🔄 Testing full pipeline analysis...');
    const response = await fetch(`${BASE_URL}/analyze-website`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        websiteUrl: 'https://pearsonvue.com'
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Full pipeline analysis completed successfully!');
      console.log('\n📋 Results Summary:');
      console.log(`🏢 Company: ${result.data.companyName}`);
      console.log(`📝 Queues identified: ${result.data.customerSupportQueues?.length || 0}`);
      console.log(`🤖 AI interventions: ${result.data.aiInterventions?.length || 0}`);
      console.log(`📊 Impact assessments: ${result.data.impactAssessment?.length || 0}`);
      
      // Pretty print the full result
      console.log('\n📄 Full Analysis Result:');
      console.log(JSON.stringify(result.data, null, 2));
    } else {
      console.error('❌ Analysis failed:', result.error);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    // Check if server is running
    try {
      const healthResponse = await fetch(`${BASE_URL}/health`);
      if (!healthResponse.ok) {
        console.log('\n💡 Make sure the server is running on http://localhost:3000');
        console.log('   Run: npm run dev');
      }
    } catch {
      console.log('\n💡 Server appears to be down. Please start it with:');
      console.log('   cd backend && npm run dev');
    }
  }
}

async function testIndividualStages() {
  console.log('\n🧪 Testing individual stages...\n');
  
  try {
    // Stage 1: Discovery
    console.log('1️⃣  Testing Discovery Stage...');
    const discoveryResponse = await fetch(`${BASE_URL}/test/discovery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ websiteUrl: 'https://pearsonvue.com' })
    });
    
    const discoveryResult = await discoveryResponse.json();
    console.log(discoveryResult.success ? '   ✅ Discovery stage passed' : '   ❌ Discovery stage failed');
    
    if (discoveryResult.success && discoveryResult.data) {
      // Stage 2: Queue Identification
      console.log('2️⃣  Testing Queue Identification Stage...');
      const queueResponse = await fetch(`${BASE_URL}/test/queue-identification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyReport: discoveryResult.data.companyReport })
      });
      
      const queueResult = await queueResponse.json();
      console.log(queueResult.success ? '   ✅ Queue identification stage passed' : '   ❌ Queue identification stage failed');
      
      if (queueResult.success && queueResult.data) {
        // Stage 3: AI Intervention
        console.log('3️⃣  Testing AI Intervention Stage...');
        const interventionResponse = await fetch(`${BASE_URL}/test/ai-intervention`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            companyName: discoveryResult.data.formalCompany.name,
            customerSupportQueues: queueResult.data.customerSupportQueues
          })
        });
        
        const interventionResult = await interventionResponse.json();
        console.log(interventionResult.success ? '   ✅ AI intervention stage passed' : '   ❌ AI intervention stage failed');
        
        if (interventionResult.success && interventionResult.data) {
          // Stage 4: Impact Mapping
          console.log('4️⃣  Testing Impact Mapping Stage...');
          const impactResponse = await fetch(`${BASE_URL}/test/impact-mapping`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              companyName: discoveryResult.data.formalCompany.name,
              aiInterventions: interventionResult.data.aiInterventions,
              customerSupportQueues: queueResult.data.customerSupportQueues
            })
          });
          
          const impactResult = await impactResponse.json();
          console.log(impactResult.success ? '   ✅ Impact mapping stage passed' : '   ❌ Impact mapping stage failed');
        }
      }
    }
    
    console.log('\n✨ Individual stage testing completed!');
    
  } catch (error) {
    console.error('❌ Individual stage testing failed:', error.message);
  }
}

// Main execution
(async () => {
  console.log('🌟 Customer Support AI Analysis Pipeline Test\n');
  
  // Test full pipeline first
  await testSampleUseCase();
  
  // Then test individual stages
  await testIndividualStages();
  
  console.log('\n🎉 Test completed!');
  console.log('📚 View API documentation at: http://localhost:3000/api-docs');
})(); 