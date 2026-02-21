import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Bot, User, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AIFormChatProps {
  messages: Message[];
  isGenerating: boolean;
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  error?: string | null;
  hasGeneratedForm?: boolean;
  starterPrompts?: string[];
}

const STARTER_PROMPTS = [
  "Create a customer feedback survey for a restaurant",
  "I need a job application form for a tech company",
  "Build a patient intake form for a medical clinic",
  "Create an event registration form with dietary preferences",
];

// Detect question patterns and topics in AI response - PRIORITY-ORDERED
const detectAIQuestionContext = (aiMessage: string): string[] => {
  const contextualPrompts: string[] = [];
  const lowerMessage = aiMessage.toLowerCase();
  
  // PRIORITY 1: Extract explicit numbered/bulleted CHOICES ONLY (not questions)
  const numberedChoices = lowerMessage.match(/\d+\.\s*\*?\*?([^:\n]+)/g);
  if (numberedChoices && numberedChoices.length >= 2) {
    numberedChoices.slice(0, 4).forEach(match => {
      const choice = match.replace(/^\d+\.\s*\*?\*?/, '').trim();
      // FILTER: Skip items that are questions (contain ?)
      if (choice.includes('?')) return;
      // FILTER: Skip items that start with question words
      if (/^(what|how|are|do|is|can|will|would|should|who|where|when|why)\s/i.test(choice)) return;
      if (choice.length > 2 && choice.length < 50) {
        contextualPrompts.push(choice.charAt(0).toUpperCase() + choice.slice(1));
      }
    });
  }
  
  // Extract examples from parentheses (e.g., X, Y, Z)
  const exampleMatches = lowerMessage.match(/\(e\.g\.,?\s*([^)]+)\)/gi);
  if (exampleMatches) {
    exampleMatches.forEach(match => {
      const examples = match.replace(/\(e\.g\.,?\s*/i, '').replace(')', '').split(/,\s*/);
      examples.slice(0, 3).forEach(example => {
        const cleaned = example.trim();
        if (cleaned.length > 2 && cleaned.length < 40 && !cleaned.includes('?')) {
          contextualPrompts.push(cleaned.charAt(0).toUpperCase() + cleaned.slice(1));
        }
      });
    });
  }
  
  // PRIORITY 2: Specific configuration questions (most actionable)
  
  // Event type questions
  if (lowerMessage.includes('what is the event about') || 
      lowerMessage.includes('type of event') ||
      lowerMessage.includes('kind of event') ||
      (lowerMessage.includes('event') && lowerMessage.includes('about'))) {
    contextualPrompts.push(
      "Conference",
      "Workshop/Training",
      "Social gathering/Party",
      "Webinar"
    );
  }
  
  // Attendee count questions
  if (lowerMessage.includes('how many attendees') || 
      lowerMessage.includes('number of attendees') ||
      lowerMessage.includes('expected attendance') ||
      lowerMessage.includes('attendee count')) {
    contextualPrompts.push(
      "Less than 50",
      "50-100 attendees",
      "100-500 attendees",
      "500+ attendees"
    );
  }
  
  // Additional details/fields questions
  if (lowerMessage.includes('other specific details') || 
      lowerMessage.includes('what else') ||
      lowerMessage.includes('additional information') ||
      lowerMessage.includes('besides name')) {
    contextualPrompts.push(
      "Just the basics (name, email)",
      "Add phone number",
      "Include company/organization",
      "Add dietary restrictions"
    );
  }
  
  // Presentation mode questions
  if (lowerMessage.includes('presentation mode') || 
      lowerMessage.includes('classic or conversational') ||
      lowerMessage.includes('one question at a time') ||
      lowerMessage.includes('all at once') ||
      lowerMessage.includes('typeform') ||
      (lowerMessage.includes('classic') && lowerMessage.includes('conversational'))) {
    contextualPrompts.push(
      "Classic (all fields visible)",
      "Conversational (one at a time)"
    );
  }
  
  // Logo questions - NEW
  if (lowerMessage.includes('logo') || 
      lowerMessage.includes('branding image') ||
      lowerMessage.includes('logo url')) {
    contextualPrompts.push(
      "No logo needed",
      "I'll add a logo URL later",
      "Use my company logo at [URL]"
    );
  }
  
  // Hex/Color format questions - NEW
  if (lowerMessage.includes('hex') || 
      lowerMessage.includes('#rrggbb') || 
      lowerMessage.includes('color code') ||
      lowerMessage.includes('specific color')) {
    contextualPrompts.push(
      "Blue (#3b82f6)",
      "Green (#22c55e)", 
      "Purple (#8b5cf6)",
      "Use default colors"
    );
  }
  
  // Design preferences (improved detection)
  if (lowerMessage.includes('design preferences') || 
      lowerMessage.includes('colors or a logo') ||
      lowerMessage.includes('look and feel') || 
      lowerMessage.includes('style') || 
      lowerMessage.includes('design') ||
      lowerMessage.includes('appearance') ||
      lowerMessage.includes('theme') ||
      (lowerMessage.includes('color') && lowerMessage.includes('logo')) ||
      lowerMessage.includes('font')) {
    contextualPrompts.push(
      "Professional blue theme",
      "Green/eco-friendly theme",
      "No specific design preferences",
      "I'll provide a logo URL"
    );
  }
  
  // Layout columns questions
  if (lowerMessage.includes('column') || lowerMessage.includes('layout') || 
      lowerMessage.includes('grid') || lowerMessage.includes('side by side')) {
    contextualPrompts.push(
      "Single column",
      "Two columns",
      "Three columns"
    );
  }
  
  // Background questions
  if (lowerMessage.includes('background') || lowerMessage.includes('backdrop')) {
    contextualPrompts.push(
      "White/light background",
      "Gradient background"
    );
  }
  
  // Thank you message questions
  if (lowerMessage.includes('thank you') || lowerMessage.includes('confirmation') || 
      lowerMessage.includes('after submit')) {
    contextualPrompts.push(
      "Use default thank you message",
      "Custom message with their name"
    );
  }
  
  // URL parameters/tracking questions
  if (lowerMessage.includes('tracking') || lowerMessage.includes('utm') || 
      lowerMessage.includes('parameter')) {
    contextualPrompts.push(
      "Add UTM tracking parameters",
      "No tracking parameters needed"
    );
  }
  
  // Partial save questions
  if (lowerMessage.includes('save progress') || lowerMessage.includes('partial') || 
      lowerMessage.includes('continue later')) {
    contextualPrompts.push(
      "Yes, enable partial save",
      "No, require full completion"
    );
  }
  
  // PRIORITY 3: General topic questions
  
  // Industry/business type questions
  if (lowerMessage.includes('industry') || lowerMessage.includes('business') || lowerMessage.includes('what type of')) {
    contextualPrompts.push(
      "Healthcare",
      "E-commerce/retail",
      "Education",
      "Restaurant",
      "HR/recruitment"
    );
  }
  
  // Target audience questions
  if (lowerMessage.includes('audience') || lowerMessage.includes('who will') || lowerMessage.includes('users')) {
    contextualPrompts.push(
      "Customers/clients",
      "Employees/staff",
      "Students",
      "General public"
    );
  }
  
  // Field count/length questions (MOVED DOWN in priority)
  if (lowerMessage.includes('how many fields') || lowerMessage.includes('how long') || lowerMessage.includes('how detailed')) {
    contextualPrompts.push(
      "Keep it short (5-7 fields)",
      "Medium length (8-12 fields)"
    );
  }
  
  // Data collection questions
  if (lowerMessage.includes('what information') || lowerMessage.includes('what data') || lowerMessage.includes('collect')) {
    contextualPrompts.push(
      "Contact details (name, email, phone)",
      "Feedback and ratings",
      "Preferences and choices"
    );
  }
  
  // Dietary/food options questions
  if (lowerMessage.includes('dietary') || 
      lowerMessage.includes('food') || 
      lowerMessage.includes('meal') ||
      lowerMessage.includes('allergen')) {
    contextualPrompts.push(
      "Vegetarian, Vegan, Gluten-Free",
      "Include all common options"
    );
  }
  
  // Specific field type questions
  if (lowerMessage.includes('file upload') || lowerMessage.includes('attachments')) {
    contextualPrompts.push("Yes, include file upload", "No file uploads needed");
  }
  
  if (lowerMessage.includes('signature')) {
    contextualPrompts.push("Yes, add signature field", "No signature needed");
  }
  
  if (lowerMessage.includes('conditional') || lowerMessage.includes('branching')) {
    contextualPrompts.push("Yes, add conditional logic", "Keep it simple");
  }
  
  // Validation questions
  if (lowerMessage.includes('validation') || lowerMessage.includes('required fields') || 
      lowerMessage.includes('minimum') || lowerMessage.includes('maximum') ||
      lowerMessage.includes('format') || lowerMessage.includes('error message')) {
    contextualPrompts.push(
      "Yes, add validation rules",
      "Make all key fields required",
      "Add email/phone format validation",
      "No special validation needed"
    );
  }

  // Calculation questions
  if (lowerMessage.includes('calculat') || lowerMessage.includes('total') || 
      lowerMessage.includes('sum') || lowerMessage.includes('formula') ||
      lowerMessage.includes('price') || lowerMessage.includes('quantity')) {
    contextualPrompts.push(
      "Yes, calculate totals automatically",
      "Add price x quantity calculation",
      "Show running total",
      "No calculations needed"
    );
  }

  // Matrix field questions
  if (lowerMessage.includes('matrix') || lowerMessage.includes('grid') || 
      lowerMessage.includes('scale') || lowerMessage.includes('likert') ||
      lowerMessage.includes('satisfaction') || lowerMessage.includes('rating scale')) {
    contextualPrompts.push(
      "Yes, add a satisfaction matrix",
      "Use 1-5 rating scale",
      "Include Strongly Disagree to Strongly Agree"
    );
  }

  // Field width/layout questions
  if (lowerMessage.includes('side by side') || lowerMessage.includes('same row') ||
      lowerMessage.includes('half width') || lowerMessage.includes('compact')) {
    contextualPrompts.push(
      "Put name fields side by side",
      "Make address fields half-width",
      "Keep single column layout"
    );
  }
  
  // PRIORITY 4: Confirmation/ready questions
  if (lowerMessage.includes('ready') || lowerMessage.includes('shall i') || lowerMessage.includes('would you like me to')) {
    contextualPrompts.push(
      "Yes, generate the form",
      "Make some changes first"
    );
  }
  
  // "Let me know answers" detection
  if ((lowerMessage.includes('let me know') || lowerMessage.includes('waiting for')) && 
      (lowerMessage.includes('answer') || lowerMessage.includes('previous questions'))) {
    contextualPrompts.push(
      "Yes, proceed with those options",
      "Let me answer each question"
    );
  }
  
  // Question mark fallback with "or" choice extraction
  if (lowerMessage.includes('?') && contextualPrompts.length === 0) {
    const orChoices = lowerMessage.match(/(\w+)\s+or\s+(\w+)/gi);
    if (orChoices) {
      orChoices.forEach(match => {
        const parts = match.split(/\s+or\s+/i);
        parts.forEach(part => {
          const cleaned = part.trim().charAt(0).toUpperCase() + part.trim().slice(1);
          if (cleaned.length > 2 && cleaned.length <= 40) contextualPrompts.push(cleaned);
        });
      });
    }
  }
  
  // Deduplicate and filter
  const uniquePrompts = [...new Set(contextualPrompts)];
  const filteredPrompts = uniquePrompts.filter(p => p.length >= 3 && p.length <= 60);
  
  return filteredPrompts.slice(0, 6); // Return up to 6 unique suggestions
};

// Contextual suggestions based on conversation state and AI response content
const getContextualSuggestions = (
  messages: Message[], 
  hasGeneratedForm: boolean
): { suggestions: string[]; contextualCount: number } => {
  // If form has been generated, show refinement suggestions
  if (hasGeneratedForm) {
    return {
      suggestions: [
        "Add more fields",
        "Make it conversational style",
        "Add conditional logic",
        "Add file upload field",
        "Include a signature field",
        "Change the color scheme",
      ],
      contextualCount: 0
    };
  }
  
  // Get assistant messages
  const assistantMessages = messages.filter(m => m.role === 'assistant');
  if (assistantMessages.length === 0) {
    return { suggestions: [], contextualCount: 0 };
  }
  
  // PRIORITIZE the most recent message first
  const lastMessage = assistantMessages[assistantMessages.length - 1].content;
  let contextualSuggestions = detectAIQuestionContext(lastMessage);
  
  // Only use older messages if no context found in latest message
  if (contextualSuggestions.length === 0 && assistantMessages.length > 1) {
    const olderContext = assistantMessages
      .slice(-3, -1) // Get 2nd and 3rd most recent
      .map(m => m.content)
      .join(' ');
    contextualSuggestions = detectAIQuestionContext(olderContext);
  }
  
  // General follow-up suggestions
  const generalSuggestions = [
    "That looks good, generate the form",
    "Add more details",
    "Make it shorter",
    "Include required validations",
  ];
  
  // Combine: context-specific first, then general
  if (contextualSuggestions.length > 0) {
    return {
      suggestions: [...contextualSuggestions, ...generalSuggestions].slice(0, 8),
      contextualCount: contextualSuggestions.length
    };
  }
  
  return {
    suggestions: generalSuggestions,
    contextualCount: 0
  };
};

// Contextual suggestion chips component
const ContextualSuggestions = ({ 
  suggestions, 
  onSelect, 
  disabled,
  contextualCount = 0
}: { 
  suggestions: string[]; 
  onSelect: (suggestion: string) => void;
  disabled?: boolean;
  contextualCount?: number;
}) => {
  if (suggestions.length === 0) return null;
  
  return (
    <div className="mt-3 -mx-4 px-4">
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-muted">
        {suggestions.map((suggestion, index) => (
          <Button
            key={index}
            variant="outline"
            size="sm"
            className={cn(
              "flex-shrink-0 text-xs h-8 rounded-full whitespace-nowrap",
              index < contextualCount
                ? "border-amber-400/50 bg-amber-500/5 hover:bg-amber-500/10 hover:border-amber-500"
                : "border-primary/30 hover:bg-primary/10 hover:border-primary/50"
            )}
            onClick={() => onSelect(suggestion)}
            disabled={disabled}
          >
            <Sparkles className={cn(
              "h-3 w-3 mr-1.5",
              index < contextualCount ? "text-amber-500" : "text-primary"
            )} />
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  );
};

export function AIFormChat({
  messages,
  isGenerating,
  onSendMessage,
  disabled,
  error,
  hasGeneratedForm = false,
  starterPrompts,
}: AIFormChatProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isGenerating || disabled) return;
    
    onSendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleStarterClick = (prompt: string) => {
    if (disabled) return;
    onSendMessage(prompt);
  };

  // Get contextual suggestions for current state
  const { suggestions: contextualSuggestions, contextualCount } = 
    getContextualSuggestions(messages, hasGeneratedForm);

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
            <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">How can I help you create a form?</h3>
              <p className="text-muted-foreground text-sm max-w-md">
                Describe the form you need - include details about your industry, 
                target audience, and what information you want to collect.
              </p>
            </div>
            
            {/* Starter Prompts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
              {(starterPrompts || STARTER_PROMPTS).map((prompt, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="text-left h-auto py-3 px-4 justify-start text-sm hover:bg-primary/5 hover:border-primary/50"
                  onClick={() => handleStarterClick(prompt)}
                  disabled={disabled}
                >
                  <Sparkles className="h-4 w-4 mr-2 flex-shrink-0 text-primary" />
                  <span className="line-clamp-2">{prompt}</span>
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <div key={index}>
                <div
                  className={cn(
                    "flex gap-3",
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-3",
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                  {message.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
                
                {/* Show contextual suggestions after assistant messages */}
                {message.role === 'assistant' && index === messages.length - 1 && !isGenerating && (
                  <ContextualSuggestions
                    suggestions={contextualSuggestions}
                    onSelect={handleStarterClick}
                    disabled={disabled}
                    contextualCount={contextualCount}
                  />
                )}
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isGenerating && messages[messages.length - 1]?.role !== 'assistant' && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center flex-shrink-0">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div className="bg-muted rounded-2xl px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="px-4 py-2 bg-destructive/10 border-t border-destructive/20">
          <div className="flex items-center gap-2 text-destructive text-sm">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t p-4 bg-background">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? "Generation limit reached" : "Describe the form you want to create..."}
            className="min-h-[44px] max-h-32 resize-none"
            disabled={isGenerating || disabled}
            rows={1}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isGenerating || disabled}
            className="flex-shrink-0 bg-gradient-primary hover:opacity-90"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
