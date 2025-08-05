import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRsvpSchema, type InsertRsvp } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Calendar, Clock, MapPin, Heart, HeartCrack, Church, Utensils, Instagram, Facebook, Mail, Menu, X } from "lucide-react";

export default function Home() {
  const [showGuestCount, setShowGuestCount] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const { toast } = useToast();

  const form = useForm<InsertRsvp>({
    resolver: zodResolver(insertRsvpSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      attendance: undefined,
      guestCount: 1,
      guestNames: [],
      message: "",
    },
  });

  const rsvpMutation = useMutation({
    mutationFn: async (data: InsertRsvp) => {
      return apiRequest("POST", "/api/rsvp", data);
    },
    onSuccess: () => {
      setShowSuccessModal(true);
      form.reset();
      setShowGuestCount(false);
      document.body.style.overflow = 'hidden';
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit RSVP. Please try again.",
        variant: "destructive",
      });
    },
  });

  const attendance = form.watch("attendance");
  const guestCount = form.watch("guestCount");

  useEffect(() => {
    setShowGuestCount(attendance === "yes");
  }, [attendance]);

  useEffect(() => {
    if (guestCount && guestCount > 1) {
      const currentNames = form.getValues("guestNames") || [];
      const newNamesArray = Array(guestCount - 1).fill("").map((_, i) => currentNames[i] || "");
      form.setValue("guestNames", newNamesArray);
    } else {
      form.setValue("guestNames", []);
    }
  }, [guestCount, form]);

  // Countdown timer effect
  useEffect(() => {
    const weddingDate = new Date('2025-10-26T16:00:00').getTime(); // October 26, 2025 at 4:00 PM
    
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = weddingDate - now;
      
      if (distance > 0) {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        setTimeLeft({ days, hours, minutes, seconds });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    document.body.style.overflow = 'auto';
  };

  const onSubmit = (data: InsertRsvp) => {
    rsvpMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-beige/90 backdrop-blur-sm z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="font-playfair text-2xl font-semibold text-gray-800">C&G</div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-8">
              <button onClick={() => scrollToSection('home')} className="text-gray-600 hover:text-sage transition-colors">Home</button>
              <button onClick={() => scrollToSection('details')} className="text-gray-600 hover:text-sage transition-colors">Details</button>
              <button onClick={() => scrollToSection('rsvp')} className="text-gray-600 hover:text-sage transition-colors">RSVP</button>
              <a href="/admin" className="text-gray-600 hover:text-sage transition-colors">Admin</a>
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-sage transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-4 pb-4 border-t border-gray-200">
              <div className="flex flex-col space-y-4 mt-4">
                <button 
                  onClick={() => { scrollToSection('home'); setMobileMenuOpen(false); }} 
                  className="text-left text-gray-600 hover:text-sage transition-colors"
                >
                  Home
                </button>
                <button 
                  onClick={() => { scrollToSection('details'); setMobileMenuOpen(false); }} 
                  className="text-left text-gray-600 hover:text-sage transition-colors"
                >
                  Details
                </button>
                <button 
                  onClick={() => { scrollToSection('rsvp'); setMobileMenuOpen(false); }} 
                  className="text-left text-gray-600 hover:text-sage transition-colors"
                >
                  RSVP
                </button>
                <a 
                  href="/admin" 
                  className="text-left text-gray-600 hover:text-sage transition-colors border-t border-gray-200 pt-4"
                >
                  Admin Dashboard
                </a>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Countdown Timer */}
      <div className="bg-sage py-6 border-b border-sage/20 mt-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center">
            <h3 className="font-playfair text-2xl font-semibold text-white mb-4">
              Countdown to Our Special Day
            </h3>
            <div className="grid grid-cols-4 gap-4 max-w-md mx-auto">
              <div className="bg-white rounded-lg p-4 shadow-sm border border-sage/20">
                <div className="text-2xl md:text-3xl font-bold text-sage">{timeLeft.days}</div>
                <div className="text-sm text-gray-600 font-medium">Days</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-sage/20">
                <div className="text-2xl md:text-3xl font-bold text-sage">{timeLeft.hours}</div>
                <div className="text-sm text-gray-600 font-medium">Hours</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-sage/20">
                <div className="text-2xl md:text-3xl font-bold text-sage">{timeLeft.minutes}</div>
                <div className="text-sm text-gray-600 font-medium">Minutes</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-sage/20">
                <div className="text-2xl md:text-3xl font-bold text-sage">{timeLeft.seconds}</div>
                <div className="text-sm text-gray-600 font-medium">Seconds</div>
              </div>
            </div>
            <p className="text-white/90 mt-4 text-sm">
              October 26th, 2025 • 4:00 PM
            </p>
          </div>
        </div>
      </div>

      {/* Couple Photo */}
      <div className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <img 
              src="/attached_assets/DSC06483_1754420233526.jpg" 
              alt="Cherise and Gerhard with their adorable dogs"
              className="w-full max-w-2xl mx-auto rounded-lg shadow-lg"
            />
            <p className="font-playfair text-lg text-gray-600 mt-6 italic">
              Cherise & Gerhard (and their furry family!)
            </p>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section id="home" className="min-h-screen relative flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80" 
            alt="Romantic wedding ceremony setup" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-black/30"></div>
        </div>
        
        <div className="relative z-10 text-center text-white px-4 animate-fade-in">
          <div className="glass-effect rounded-3xl p-8 md:p-12 max-w-2xl mx-auto">
            <h1 className="font-playfair text-4xl sm:text-6xl md:text-7xl font-bold mb-6 text-gray-800 animate-float">
              Cherise & Gerhard
            </h1>
            <div className="w-24 h-px bg-gold mx-auto mb-6"></div>
            <p className="font-inter text-lg sm:text-xl md:text-2xl text-gray-700 mb-8">
              Together with their families, request the pleasure of your company
            </p>
            <div className="space-y-3 text-gray-600 mb-8">
              <div className="flex items-center justify-center gap-3 text-sm sm:text-lg">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-sage flex-shrink-0" />
                <span>Sunday, October 26th, 2025</span>
              </div>
              <div className="flex items-center justify-center gap-3 text-sm sm:text-lg">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-sage flex-shrink-0" />
                <span>4:00 PM</span>
              </div>
              <div className="flex items-center justify-center gap-3 text-sm sm:text-lg">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-sage flex-shrink-0" />
                <span>Rosewood Manor, Napa Valley</span>
              </div>
            </div>
            <Button 
              onClick={() => scrollToSection('rsvp')}
              className="bg-sage text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-sage/90 transition-all transform hover:scale-105 shadow-lg"
            >
              RSVP Now
            </Button>
          </div>
        </div>
      </section>

      {/* Wedding Details */}
      <section id="details" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16 animate-slide-up">
            <h2 className="font-playfair text-5xl font-bold text-gray-800 mb-4">Wedding Details</h2>
            <div className="w-24 h-px bg-gold mx-auto mb-6"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Join us for a day filled with love, laughter, and unforgettable memories as we begin our journey together.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 mb-16">
            <div className="bg-beige/40 rounded-2xl p-8 text-center">
              <div className="w-16 h-16 bg-sage rounded-full mx-auto mb-6 flex items-center justify-center">
                <Church className="text-white w-8 h-8" />
              </div>
              <h3 className="font-playfair text-2xl font-semibold mb-4 text-gray-800">Ceremony</h3>
              <p className="text-gray-600 mb-2">4:00 PM - 5:00 PM</p>
              <p className="text-gray-600 mb-4">Rosewood Manor Gardens</p>
              <p className="text-sm text-gray-500">1234 Vineyard Lane, Napa Valley, CA 94559</p>
            </div>

            <div className="bg-sage/20 rounded-2xl p-8 text-center">
              <div className="w-16 h-16 bg-beige rounded-full mx-auto mb-6 flex items-center justify-center">
                <Utensils className="text-white w-8 h-8" />
              </div>
              <h3 className="font-playfair text-2xl font-semibold mb-4 text-gray-800">Reception</h3>
              <p className="text-gray-600 mb-2">6:00 PM - 11:00 PM</p>
              <p className="text-gray-600 mb-4">Rosewood Manor Ballroom</p>
              <p className="text-sm text-gray-500">Dinner, Dancing & Celebration</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <img 
                src="https://images.unsplash.com/photo-1606800052052-a08af7148866?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Wedding flower arrangements" 
                className="w-full h-64 object-cover rounded-2xl mb-4 shadow-lg" 
              />
              <h4 className="font-playfair text-xl font-semibold mb-2">Dress Code</h4>
              <p className="text-gray-600">Cocktail Attire</p>
            </div>

            <div className="text-center">
              <img 
                src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Romantic wedding venue" 
                className="w-full h-64 object-cover rounded-2xl mb-4 shadow-lg" 
              />
              <h4 className="font-playfair text-xl font-semibold mb-2">Accommodations</h4>
              <p className="text-gray-600">Hotel blocks available</p>
            </div>

            <div className="text-center">
              <img 
                src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Elegant wedding decorations" 
                className="w-full h-64 object-cover rounded-2xl mb-4 shadow-lg" 
              />
              <h4 className="font-playfair text-xl font-semibold mb-2">Registry</h4>
              <p className="text-gray-600">Your presence is our gift</p>
            </div>
          </div>
        </div>
      </section>

      {/* RSVP Section */}
      <section id="rsvp" className="py-20 bg-light-gray">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-playfair text-5xl font-bold text-gray-800 mb-4">RSVP</h2>
            <div className="w-24 h-px bg-gold mx-auto mb-6"></div>
            <p className="text-lg text-gray-600">Please respond by April 15th, 2024</p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-semibold text-gray-800">First Name</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            className="px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-sage transition-colors text-lg" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-semibold text-gray-800">Last Name</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            className="px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-sage transition-colors text-lg" 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg font-semibold text-gray-800">Email Address</FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          {...field} 
                          className="px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-sage transition-colors text-lg" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="attendance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg font-semibold text-gray-800">Will you be attending?</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="grid grid-cols-2 gap-4"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="yes" id="yes" className="sr-only" />
                            <label 
                              htmlFor="yes" 
                              className={`w-full p-4 text-center border-2 rounded-xl transition-all cursor-pointer ${
                                field.value === 'yes' 
                                  ? 'border-sage bg-sage/20 shadow-lg ring-2 ring-sage/30' 
                                  : 'border-gray-200 hover:border-sage/50'
                              }`}
                            >
                              <Heart className="w-8 h-8 text-sage mb-2 mx-auto" />
                              <p className={`${field.value === 'yes' ? 'font-bold text-sage' : 'font-semibold'}`}>
                                Joyfully Accept
                              </p>
                            </label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="no" id="no" className="sr-only" />
                            <label 
                              htmlFor="no" 
                              className={`w-full p-4 text-center border-2 rounded-xl transition-all cursor-pointer ${
                                field.value === 'no' 
                                  ? 'border-rose-gold bg-rose-gold/20 shadow-lg ring-2 ring-rose-gold/30' 
                                  : 'border-gray-200 hover:border-rose-gold/50'
                              }`}
                            >
                              <HeartCrack className="w-8 h-8 text-rose-gold mb-2 mx-auto" />
                              <p className={`${field.value === 'no' ? 'font-bold text-rose-gold' : 'font-semibold'}`}>
                                Regretfully Decline
                              </p>
                            </label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {showGuestCount && (
                  <FormField
                    control={form.control}
                    name="guestCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-semibold text-gray-800">Number of guests</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={(value) => field.onChange(parseInt(value))}
                            value={field.value?.toString()}
                            className="grid grid-cols-4 gap-2"
                          >
                            {[1, 2, 3, 4].map((num) => (
                              <div key={num} className="flex items-center space-x-2">
                                <RadioGroupItem value={num.toString()} id={`guest-${num}`} className="sr-only peer" />
                                <label 
                                  htmlFor={`guest-${num}`} 
                                  className={`w-full p-3 text-center border-2 rounded-xl transition-all cursor-pointer ${
                                    field.value === num 
                                      ? 'border-sage bg-sage/10' 
                                      : 'border-gray-200 hover:border-sage/50'
                                  }`}
                                >
                                  <p className="font-semibold">{num === 4 ? '4+' : num}</p>
                                </label>
                              </div>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* Guest Names Input */}
                {showGuestCount && guestCount && guestCount > 1 && (
                  <div className="space-y-4">
                    <FormLabel className="text-lg font-semibold text-gray-800">Names of additional guests</FormLabel>
                    {Array.from({ length: guestCount - 1 }, (_, index) => (
                      <FormField
                        key={index}
                        control={form.control}
                        name={`guestNames.${index}` as any}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder={`Guest ${index + 2} name`}
                                className="px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-sage transition-colors h-auto"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                )}

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg font-semibold text-gray-800">Special Message (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Share any special notes or messages with us..."
                          value={field.value || ""}
                          onChange={field.onChange}
                          rows={4}
                          className="px-4 py-4 border-2 border-gray-200 rounded-xl focus:border-sage transition-colors resize-none" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  disabled={rsvpMutation.isPending}
                  className="w-full bg-sage text-white py-4 rounded-xl text-lg font-semibold hover:bg-sage/90 transition-all transform hover:scale-[1.02] shadow-lg disabled:opacity-50 disabled:cursor-not-allowed h-auto"
                >
                  {rsvpMutation.isPending ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Sending...
                    </>
                  ) : (
                    "Send RSVP"
                  )}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <div className="mb-8">
            <img 
              src="https://images.unsplash.com/photo-1606216794074-735e91aa2c92?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" 
              alt="Elegant wedding decoration" 
              className="w-32 h-32 rounded-full mx-auto mb-6 object-cover shadow-lg" 
            />
            <h3 className="font-playfair text-3xl font-bold mb-2">Cherise & Gerhard</h3>
            <p className="text-gray-300">October 26th, 2025</p>
          </div>
          <div className="flex justify-center space-x-6 mb-8">
            <a href="#" className="text-gray-300 hover:text-white transition-colors">
              <Instagram className="w-6 h-6" />
            </a>
            <a href="#" className="text-gray-300 hover:text-white transition-colors">
              <Facebook className="w-6 h-6" />
            </a>
            <a href="mailto:rsvp@sarahandmichael.com" className="text-gray-300 hover:text-white transition-colors">
              <Mail className="w-6 h-6" />
            </a>
          </div>
          <p className="text-gray-400 text-sm">
            Made with <Heart className="w-4 h-4 text-rose-gold inline mx-1" /> for our special day
          </p>
        </div>
      </footer>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50">
          <div className="min-h-screen flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
              <div className="w-16 h-16 bg-sage rounded-full mx-auto mb-6 flex items-center justify-center">
                <Heart className="text-white w-8 h-8" />
              </div>
              <h3 className="font-playfair text-2xl font-bold text-gray-800 mb-4">RSVP Received!</h3>
              <p className="text-gray-600 mb-6">Thank you for your response. We're so excited to celebrate with you!</p>
              <Button 
                onClick={closeSuccessModal}
                className="w-full bg-sage text-white py-3 rounded-xl font-semibold hover:bg-sage/90 transition-colors"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
