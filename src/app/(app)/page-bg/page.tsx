
'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Upload, Trash2, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BackgroundEditor } from './background-editor';

export type Template = {
  id: string;
  name: string;
  dataUrl: string;
  style?: {
    position: { x: number; y: number };
    scale: { width: number; height: number; };
  }
};

const TEMPLATES_STORAGE_KEY = 'billbook-bg-templates';
const ACTIVE_TEMPLATE_STORAGE_KEY = 'billbook-active-bg';


export default function PageBgManager() {
  const [templates, setTemplates] = React.useState<Template[]>([]);
  const [activeTemplateId, setActiveTemplateId] = React.useState<string | null>(null);
  const [editingTemplate, setEditingTemplate] = React.useState<Template | null>(null);
  const [isInitialized, setIsInitialized] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    try {
      const storedTemplates = localStorage.getItem(TEMPLATES_STORAGE_KEY);
      if (storedTemplates) {
        setTemplates(JSON.parse(storedTemplates));
      }
      const storedActiveTemplate = localStorage.getItem(ACTIVE_TEMPLATE_STORAGE_KEY);
      if(storedActiveTemplate) {
        setActiveTemplateId(storedActiveTemplate);
      }
    } catch (error) {
      console.error('Failed to load templates from localStorage', error);
    }
    setIsInitialized(true);
  }, []);

  React.useEffect(() => {
    if (isInitialized) {
      localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
      if(activeTemplateId) {
        localStorage.setItem(ACTIVE_TEMPLATE_STORAGE_KEY, activeTemplateId);
      } else {
        localStorage.removeItem(ACTIVE_TEMPLATE_STORAGE_KEY);
      }
    }
  }, [templates, activeTemplateId, isInitialized]);
  
  const handleUpdateTemplate = (updatedTemplate: Template) => {
    setTemplates(prev => prev.map(t => t.id === updatedTemplate.id ? updatedTemplate : t));
    setEditingTemplate(null);
    toast({
      title: 'Template Updated',
      description: `"${updatedTemplate.name}" has been saved.`
    });
  };


  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        toast({
            variant: 'destructive',
            title: 'Invalid File Type',
            description: 'Please upload an image file.',
        });
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const templateName = file.name.replace(/\.[^/.]+$/, ""); // Remove file extension
      const newTemplate: Template = {
        id: `template-${Date.now()}`,
        name: templateName,
        dataUrl: dataUrl,
      };
      setTemplates(prev => [...prev, newTemplate]);
      toast({
        title: 'Template Uploaded',
        description: `"${templateName}" has been added.`,
      });
    };
    reader.readAsDataURL(file);

    // Reset file input
    event.target.value = '';
  };

  const handleDeleteTemplate = (templateId: string) => {
    setTemplates(prev => prev.filter(t => t.id !== templateId));
    if (activeTemplateId === templateId) {
        setActiveTemplateId(null);
    }
    toast({
        title: 'Template Deleted',
    });
  };

  const handleSelectTemplate = (templateId: string | null) => {
    if (activeTemplateId === templateId) {
      setActiveTemplateId(null); // Unselect if already active
      toast({ title: 'Background deselected' });
    } else {
      setActiveTemplateId(templateId);
      toast({ title: 'Background selected' });
    }
  }

  if (!isInitialized) {
    return <div>Loading background templates...</div>;
  }
  
  if (editingTemplate) {
    return <BackgroundEditor template={editingTemplate} onBack={() => setEditingTemplate(null)} onSave={handleUpdateTemplate} />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Manage Page Background</CardTitle>
        <CardDescription>Upload and select background images for your bills. The selected background will be applied during printing.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-8">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
            />
            <Button onClick={handleUploadClick}>
                <Upload className="mr-2 h-4 w-4" />
                Upload Template
            </Button>
        </div>

        {templates.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {/* Default White Background Card */}
            <div className="border rounded-lg overflow-hidden flex flex-col group">
              <div className="relative aspect-[3/4] bg-white border-b flex items-center justify-center">
                <p className="text-muted-foreground text-lg">Default</p>
              </div>
              <div className="p-3 bg-card flex-grow flex flex-col justify-between">
                <p className="text-sm font-semibold truncate mb-2">White Background</p>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant={activeTemplateId === null ? 'default' : 'secondary'}
                    onClick={() => handleSelectTemplate(null)}
                    className="flex-1"
                  >
                    {activeTemplateId === null ? 'Selected' : 'Select'}
                  </Button>
                </div>
              </div>
            </div>
            
            {templates.map(template => (
              <div key={template.id} className="border rounded-lg overflow-hidden flex flex-col group">
                <Dialog>
                    <DialogTrigger asChild>
                        <div className="relative aspect-[3/4] bg-muted cursor-pointer overflow-hidden">
                           <Image
                              src={template.dataUrl}
                              alt={template.name}
                              fill
                              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                              className="object-cover w-full h-full"
                              style={{
                                transform: template.style ? `translate(${template.style.position.x}px, ${template.style.position.y}px) scale(${template.style.scale.width}, ${template.style.scale.height})` : 'none',
                                transformOrigin: 'center center'
                              }}
                            />
                             <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <p className="text-white font-bold">Click to Preview</p>
                            </div>
                        </div>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
                        <DialogHeader>
                            <DialogTitle>{template.name}</DialogTitle>
                        </DialogHeader>
                        <ScrollArea className="flex-grow relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={template.dataUrl} alt={template.name} className="max-w-full h-auto" />
                        </ScrollArea>
                    </DialogContent>
                </Dialog>
                <div className="p-3 bg-card flex-grow flex flex-col justify-between">
                  <p className="text-sm font-semibold truncate mb-2">{template.name}</p>
                   <div className="flex items-center gap-1">
                        <Button 
                            size="sm" 
                            variant={activeTemplateId === template.id ? 'default' : 'secondary'}
                            onClick={() => handleSelectTemplate(template.id)}
                            className="flex-1"
                        >
                            {activeTemplateId === template.id ? 'Selected' : 'Select'}
                        </Button>
                        <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => setEditingTemplate(template)}>
                            <Edit className="h-4 w-4" />
                        </Button>
                         <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteTemplate(template.id)}
                            className="h-9 w-9"
                        >
                            <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                   </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border-dashed border-2 rounded-lg">
            <p className="text-muted-foreground">No templates uploaded yet.</p>
            <p className="text-sm text-muted-foreground mt-2">Click "Upload Template" to add your first background.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
