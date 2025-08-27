"use client";

import { useState } from 'react';
import { ApexLogo } from './apex-logo';
import { Button } from './ui/button';

export function LogoShowcasePage() {
  const [currentVariant, setCurrentVariant] = useState<'landing' | 'loading'>('landing');
  const [currentSize, setCurrentSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [key, setKey] = useState(0); // Force re-render for animations

  const resetAnimation = (variant: 'landing' | 'loading') => {
    setCurrentVariant(variant);
    setKey(prev => prev + 1); // Force component re-mount to restart animations
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            APEX Logo Showcase
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Interactive demonstration of the APEX logo with different animation variants 
            for landing page entrance effects and loading states.
          </p>
        </div>

        {/* Control Panel */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Logo Controls</h2>
          
          <div className="flex flex-wrap gap-4 mb-6">
            {/* Animation Variant Controls */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Animation Variant
              </label>
              <div className="flex gap-2">
                <Button
                  onClick={() => resetAnimation('landing')}
                  variant={currentVariant === 'landing' ? 'default' : 'outline'}
                  className="px-4 py-2"
                >
                  Landing Page
                </Button>
                <Button
                  onClick={() => resetAnimation('loading')}
                  variant={currentVariant === 'loading' ? 'default' : 'outline'}
                  className="px-4 py-2"
                >
                  Loading Page
                </Button>
              </div>
            </div>

            {/* Size Controls */}
            <div className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-2">
                Logo Size
              </label>
              <div className="flex gap-2">
                <Button
                  onClick={() => setCurrentSize('small')}
                  variant={currentSize === 'small' ? 'default' : 'outline'}
                  size="sm"
                >
                  Small
                </Button>
                <Button
                  onClick={() => setCurrentSize('medium')}
                  variant={currentSize === 'medium' ? 'default' : 'outline'}
                  size="sm"
                >
                  Medium
                </Button>
                <Button
                  onClick={() => setCurrentSize('large')}
                  variant={currentSize === 'large' ? 'default' : 'outline'}
                  size="sm"
                >
                  Large
                </Button>
              </div>
            </div>
          </div>

          {/* Animation Description */}
          <div className="bg-gray-50 rounded-md p-4">
            <h3 className="font-medium text-gray-800 mb-2">Current Animation:</h3>
            <p className="text-gray-600">
              {currentVariant === 'landing' 
                ? "Landing Page: Staggered entrance with slide-in effects and scale animations. Each letter appears sequentially from left to right with a slight delay."
                : "Loading Page: Continuous pulsing animation with each letter brightening in sequence. Perfect for indicating ongoing background processes."
              }
            </p>
          </div>
        </div>

        {/* Logo Display Areas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Main Logo Display */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-gray-800 text-white text-center py-3">
              <h3 className="text-lg font-semibold">
                {currentVariant === 'landing' ? 'Landing Page Context' : 'Loading Page Context'}
              </h3>
            </div>
            
            <div className="h-64 flex items-center justify-center bg-gradient-to-r from-gray-50 to-white">
              <ApexLogo 
                key={key}
                variant={currentVariant}
                size={currentSize}
                className="drop-shadow-sm"
              />
            </div>
            
            <div className="p-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 text-center">
                {currentVariant === 'landing' 
                  ? "This would appear above the main entry text box to grab user attention"
                  : "This would display in modals during page transitions and API calls"
                }
              </p>
            </div>
          </div>

          {/* Dark Background Preview */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-gray-800 text-white text-center py-3">
              <h3 className="text-lg font-semibold">Dark Background Preview</h3>
            </div>
            
            <div className="h-64 flex items-center justify-center bg-gray-900">
              <ApexLogo 
                key={`dark-${key}`}
                variant={currentVariant}
                size={currentSize}
                className="drop-shadow-lg"
              />
            </div>
            
            <div className="p-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 text-center">
                Logo maintains readability on dark backgrounds with subtle gray palette
              </p>
            </div>
          </div>
        </div>

        {/* Design Specifications */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Design Specifications</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Typography */}
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Typography</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Bold, italic sans-serif</li>
                <li>• 15-degree skew for motion</li>
                <li>• Increased letter spacing</li>
              </ul>
            </div>

            {/* Color Palette */}
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Color Palette</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{backgroundColor: '#9ca3af'}}></div>
                  <span className="text-sm text-gray-600">A: gray-400</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{backgroundColor: '#6b7280'}}></div>
                  <span className="text-sm text-gray-600">P: gray-500</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{backgroundColor: '#4b5563'}}></div>
                  <span className="text-sm text-gray-600">E: gray-600</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{backgroundColor: '#374151'}}></div>
                  <span className="text-sm text-gray-600">X: gray-700</span>
                </div>
              </div>
            </div>

            {/* Positioning */}
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Positioning</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• 8px horizontal shift per letter</li>
                <li>• ±2px vertical rhythm</li>
                <li>• Progressive right movement</li>
              </ul>
            </div>

            {/* Animation Features */}
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Animations</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Staggered entrance effects</li>
                <li>• Continuous pulse loading</li>
                <li>• Hover interactions</li>
                <li>• Scale and transform</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Usage Examples */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Usage Examples</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Small Size Example */}
            <div className="text-center">
              <h3 className="font-medium text-gray-700 mb-3">Small (120px) - Navbar</h3>
              <div className="h-16 bg-gray-50 rounded border flex items-center justify-center">
                <ApexLogo size="small" variant="landing" />
              </div>
            </div>

            {/* Medium Size Example */}
            <div className="text-center">
              <h3 className="font-medium text-gray-700 mb-3">Medium (200px) - Standard</h3>
              <div className="h-20 bg-gray-50 rounded border flex items-center justify-center">
                <ApexLogo size="medium" variant="landing" />
              </div>
            </div>

            {/* Large Size Example */}
            <div className="text-center">
              <h3 className="font-medium text-gray-700 mb-3">Large (280px) - Hero</h3>
              <div className="h-24 bg-gray-50 rounded border flex items-center justify-center">
                <ApexLogo size="large" variant="landing" />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-500">
          <p className="text-sm">
            This is a temporary showcase page for logo development and testing.
            The final logo will be integrated into the main application components.
          </p>
        </div>
      </div>
    </div>
  );
}

export default LogoShowcasePage;