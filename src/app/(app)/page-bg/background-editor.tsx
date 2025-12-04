
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save, ZoomIn, ZoomOut } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import type { Template } from './page';


type BackgroundEditorProps = {
  template: Template;
  onBack: () => void;
  onSave: (updatedTemplate: Template) => void;
};

export function BackgroundEditor({ template, onBack, onSave }: BackgroundEditorProps) {
  const [position, setPosition] = React.useState(template.style?.position || { x: 0, y: 0 });
  const [scale, setScale] = React.useState(template.style?.scale || { width: 1, height: 1 });
  const [isDragging, setIsDragging] = React.useState(false);
  const [dragStart, setDragStart] = React.useState({ x: 0, y: 0 });
  const containerRef = React.useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleSave = () => {
    const updatedTemplate = {
      ...template,
      style: {
        position,
        scale
      }
    };
    onSave(updatedTemplate);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="font-headline text-2xl">
            Editing Background: {template.name}
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Templates
            </Button>
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex justify-center items-center p-4 bg-muted/50 rounded-md">
        <div
          ref={containerRef}
          className="relative w-full max-w-[794px] aspect-[210/297] bg-muted shadow-lg overflow-hidden cursor-grab"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          {/* Background Image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={template.dataUrl}
            alt={template.name}
            className="absolute top-0 left-0 object-cover select-none pointer-events-none"
            style={{
              width: '100%',
              height: '100%',
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale.width}, ${scale.height})`,
            }}
          />

          {/* Content Overlay */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              width: '100%',
              height: '100%',
              boxSizing: 'border-box',
            }}
          >
             <div className="w-[90%] mx-auto box-border text-xs">
                <div className="h-[240px]"></div>
                <div className="text-center font-bold text-sm mb-1 h-auto p-1 border-2 border-dashed border-foreground/30 bg-background/30">Header Text</div>
                <div className="text-xl font-bold text-center font-headline p-1 border-2 border-dashed border-foreground/30 bg-background/30 mt-1">BILL</div>
                
                <div className="border-2 border-dashed border-foreground/30 mt-2">
                  <div className="text-center font-bold bg-muted/30 p-1 border-b-2 border-dashed border-foreground/30">CUSTOMER INFORMATION</div>
                  <div className="h-28 p-1 border-2 border-dashed border-foreground/30 bg-background/30 m-1">Customer Info Table</div>
                </div>

                <div className="border-2 border-dashed border-foreground/30 mt-4">
                   <div className="text-center font-bold bg-muted/30 p-1 border-b-2 border-dashed border-foreground/30">ORDER INFORMATION</div>
                   <div className="h-64 p-1 border-2 border-dashed border-foreground/30 bg-background/30 m-1">Order Items Table</div>
                </div>

                <div className="mt-4 flex justify-between items-start h-20">
                    <div className="text-left w-2/3 p-1 border-2 border-dashed border-foreground/30 bg-background/30 h-full">Rupees in words...</div>
                    <div className="text-right w-1/3 p-1 border-2 border-dashed border-foreground/30 bg-background/30 h-full ml-2">Total Amount...</div>
                </div>
                
                <div className="flex justify-end mt-16" style={{paddingRight: '7rem'}}>
                    <div className="text-center p-1 border-2 border-dashed border-foreground/30 bg-background/30">
                        <p className="font-bold">MAK ENTERPRISES</p>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <div className="w-full max-w-md mx-auto grid grid-cols-2 gap-8">
            <div>
                <Label htmlFor="width-slider" className="mb-2 flex items-center justify-center">
                    Width
                </Label>
                <Slider
                    id="width-slider"
                    min={0.1}
                    max={3}
                    step={0.05}
                    value={[scale.width]}
                    onValueChange={(value) => setScale(s => ({ ...s, width: value[0] }))}
                />
            </div>
            <div>
                <Label htmlFor="height-slider" className="mb-2 flex items-center justify-center">
                    Height
                </Label>
                <Slider
                    id="height-slider"
                    min={0.1}
                    max={3}
                    step={0.05}
                    value={[scale.height]}
                    onValueChange={(value) => setScale(s => ({ ...s, height: value[0] }))}
                />
            </div>
        </div>
      </CardFooter>
    </Card>
  );
}
