import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Upload, 
  Users, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Mail, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  ArrowLeft,
  Heart
} from "lucide-react";
import type { Guest, Rsvp } from "@shared/schema";

export default function Admin() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Fetch guests
  const { data: guests = [], isLoading: guestsLoading } = useQuery<Guest[]>({
    queryKey: ["/api/guests"],
  });

  // Fetch RSVPs
  const { data: rsvps = [], isLoading: rsvpsLoading } = useQuery<Rsvp[]>({
    queryKey: ["/api/rsvps"],
  });

  // Fetch RSVP stats
  const { data: stats, isLoading: statsLoading } = useQuery<{
    total: number;
    accepted: number;
    declined: number;
    pending: number;
  }>({
    queryKey: ["/api/rsvp-stats"],
  });

  // Upload guests mutation
  const uploadGuestsMutation = useMutation({
    mutationFn: async (names: string[]) => {
      return apiRequest("POST", "/api/guests", { names });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rsvp-stats"] });
      toast({
        title: "Success",
        description: "Guest list uploaded successfully!",
      });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload guest list",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = () => {
    if (!selectedFile) {
      toast({
        title: "Error",
        description: "Please select a file first",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const names = text
          .split(/\n|,/)
          .map(name => name.trim())
          .filter(name => name.length > 0);
        
        if (names.length === 0) {
          toast({
            title: "Error",
            description: "No valid names found in file",
            variant: "destructive",
          });
          return;
        }

        uploadGuestsMutation.mutate(names);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to parse file",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(selectedFile);
  };

  const getAttendanceStatus = (rsvp: Rsvp) => {
    if (rsvp.attendance === "yes") {
      return { text: "Accepted", color: "bg-green-100 text-green-800", icon: CheckCircle };
    } else {
      return { text: "Declined", color: "bg-red-100 text-red-800", icon: XCircle };
    }
  };

  const formatDateTime = (date: Date | string | null | undefined) => {
    if (!date) return "Unknown";
    return new Date(date).toLocaleString();
  };

  if (guestsLoading || rsvpsLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.location.href = '/'}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Website
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="font-playfair text-3xl font-bold text-gray-800">Wedding Admin</h1>
                <p className="text-gray-600">Manage your wedding guest list and RSVPs</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Guests</p>
                  <p className="text-2xl font-bold text-gray-900">{stats?.total || 0}</p>
                </div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Accepted</p>
                  <p className="text-2xl font-bold text-green-600">{stats?.accepted || 0}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Declined</p>
                  <p className="text-2xl font-bold text-red-600">{stats?.declined || 0}</p>
                </div>
                <XCircle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats?.pending || 0}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="guest-management" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="guest-management">Guest Management</TabsTrigger>
            <TabsTrigger value="rsvp-tracking">RSVP Tracking</TabsTrigger>
          </TabsList>

          <TabsContent value="guest-management" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Upload Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Upload Guest List
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.txt"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-sm text-gray-600 mb-2">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">CSV or TXT files only</p>
                    </label>
                  </div>
                  
                  {selectedFile && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm font-medium text-gray-700">Selected file:</p>
                      <p className="text-sm text-gray-600">{selectedFile.name}</p>
                    </div>
                  )}
                  
                  <Button 
                    onClick={handleFileUpload}
                    disabled={!selectedFile || uploadGuestsMutation.isPending}
                    className="w-full bg-sage hover:bg-sage/90"
                  >
                    {uploadGuestsMutation.isPending ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Uploading...
                      </>
                    ) : (
                      "Upload Guest List"
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Current Guest List */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Current Guest List
                    </span>
                    <Badge variant="secondary">{guests.length} guests</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-2">
                      {guests.map((guest) => {
                        const hasRsvp = rsvps.find(rsvp => 
                          `${rsvp.firstName} ${rsvp.lastName}`.toLowerCase().includes(guest.name.toLowerCase()) ||
                          guest.name.toLowerCase().includes(`${rsvp.firstName} ${rsvp.lastName}`.toLowerCase())
                        );
                        
                        return (
                          <div key={guest.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg">
                            <span className="font-medium text-gray-900">{guest.name}</span>
                            <Badge 
                              variant={hasRsvp ? (hasRsvp.attendance === "yes" ? "default" : "destructive") : "secondary"}
                              className={hasRsvp?.attendance === "yes" ? "bg-green-100 text-green-800" : ""}
                            >
                              {hasRsvp ? (hasRsvp.attendance === "yes" ? "Accepted" : "Declined") : "Pending"}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="rsvp-tracking" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Recent RSVPs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    {rsvps.map((rsvp) => {
                      const status = getAttendanceStatus(rsvp);
                      const StatusIcon = status.icon;
                      
                      return (
                        <div key={rsvp.id} className="border rounded-lg p-4 bg-white shadow-sm">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-semibold text-gray-900">
                                {rsvp.firstName} {rsvp.lastName}
                              </h4>
                              <p className="text-sm text-gray-600">{rsvp.email}</p>
                            </div>
                            <div className="text-right">
                              <Badge className={status.color}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {status.text}
                              </Badge>
                              {rsvp.guestCount && rsvp.attendance === "yes" && (
                                <p className="text-xs text-gray-500 mt-1">
                                  {rsvp.guestCount} guest{rsvp.guestCount !== 1 ? 's' : ''}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          {rsvp.dietaryRestrictions && rsvp.dietaryRestrictions.length > 0 && (
                            <div className="mb-2">
                              <p className="text-xs font-medium text-gray-700 mb-1">Dietary Restrictions:</p>
                              <div className="flex flex-wrap gap-1">
                                {rsvp.dietaryRestrictions.map((restriction, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {restriction}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {rsvp.message && (
                            <div className="mb-2">
                              <p className="text-xs font-medium text-gray-700 mb-1">Message:</p>
                              <p className="text-sm text-gray-600 italic">"{rsvp.message}"</p>
                            </div>
                          )}
                          
                          <p className="text-xs text-gray-500">
                            Received: {formatDateTime(rsvp.createdAt)}
                          </p>
                        </div>
                      );
                    })}
                    
                    {rsvps.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <Heart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>No RSVPs received yet</p>
                        <p className="text-sm">Responses will appear here as they come in</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Email Settings */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Email Notification Settings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="font-medium text-gray-700">Admin Notifications</label>
                  <Badge variant="secondary">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <label className="font-medium text-gray-700">Guest Confirmations</label>
                  <Badge variant="secondary">Enabled</Badge>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Admin Email Address
                  </label>
                  <Input 
                    type="email" 
                    value={process.env.ADMIN_EMAIL || "admin@wedding.com"} 
                    readOnly
                    className="bg-gray-50"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Email notifications are sent automatically when RSVPs are received
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
