'use client';

import React, { useState } from 'react';
import { 
  Bike, 
  MapPin, 
  Navigation, 
  CheckCircle2, 
  Clock, 
  Camera, 
  QrCode, 
  ShieldCheck, 
  Award,
  ChevronRight,
  TrendingUp,
  Package,
  Power,
  Zap,
  ArrowRight,
  Truck,
  Sparkles
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import QRModal from '@/components/QRModal';
import { DistributionTask } from '@/types';
import { calculateDistanceKm } from '@/lib/utils';

export default function VolunteerPage() {
  const { 
    tasks, 
    currentUser, 
    organizations,
    users,
    assignVolunteer, 
    completeDeliveryTask,
    applyForNgoAffiliation,
    toggleVolunteerDutyStatus
  } = useApp();

  const [activeQrModalTask, setActiveQrModalTask] = useState<DistributionTask | null>(null);
  const [showDeliveryProofModal, setShowDeliveryProofModal] = useState<DistributionTask | null>(null);
  const [showAffiliationModal, setShowAffiliationModal] = useState(false);
  const [actualCount, setActualCount] = useState(45);
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [lastDeliveredNotice, setLastDeliveredNotice] = useState<string | null>(null);

  // Form state for applying
  const [applyNgoId, setApplyNgoId] = useState('org-ngo-1');
  const [applyVehicleType, setApplyVehicleType] = useState<any>('SCOOTER');
  const [applyVehicleNumber, setApplyVehicleNumber] = useState('UP-14-BT-1102');
  const [applyCapacity, setApplyCapacity] = useState(30);
  const [applyNotes, setApplyNotes] = useState('Available for evening delivery runs in Ghaziabad with thermal bag.');

  const ngoList = organizations.filter(o => o.type === 'NGO' || o.type === 'COMMUNITY_KITCHEN');

  const isOnDuty = currentUser.isOnDuty !== false;

  // Active in-transit or assigned tasks for current volunteer
  const myActiveTask = tasks.find(t => 
    t.assignedVolunteerId === currentUser.id && 
    (t.status === 'ASSIGNED' || t.status === 'IN_TRANSIT')
  );

  const openTasks = tasks.filter(t => t.status === 'OPEN');
  const completedTasks = tasks.filter(t => t.status === 'DELIVERED_VERIFIED');

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Volunteer Profile Banner & Duty Status Control */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start space-x-4">
              <div className={`p-3 rounded-2xl ${isOnDuty ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                <Bike className="w-8 h-8" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">{currentUser.name}</h2>
                  {currentUser.volunteerTier === 'NGO_VERIFIED' ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      NGO Verified Courier
                    </span>
                  ) : currentUser.affiliationStatus === 'APPLICATION_PENDING' ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      Affiliation Pending Approval
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                      Independent Applicant
                    </span>
                  )}

                  {/* DUTY STATUS BADGE */}
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                    isOnDuty ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/30' : 'bg-slate-200 text-slate-600'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${isOnDuty ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                    {isOnDuty ? 'Active on Duty' : 'Off Duty'}
                  </span>
                </div>

                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {currentUser.volunteerTier === 'NGO_VERIFIED' 
                    ? `Affiliated Hub: Hope & Nourishment Foundation • Transport Mode: ${currentUser.vehicleType || 'Two-Wheeler'} (${currentUser.carryingCapacityKg || 35}kg max)`
                    : currentUser.affiliationStatus === 'APPLICATION_PENDING'
                    ? `Application submitted to: ${currentUser.appliedNgoName || 'NGO Partner'} • Reviewing transport license & capacity`
                    : 'Independent Courier: Must be verified by an NGO before claiming high-volume or hot-prepared food.'}
                </p>

                {currentUser.volunteerTier !== 'NGO_VERIFIED' && currentUser.affiliationStatus !== 'APPLICATION_PENDING' && (
                  <button
                    onClick={() => setShowAffiliationModal(true)}
                    className="mt-2 text-xs font-bold text-blue-600 hover:text-blue-700 underline underline-offset-2 flex items-center gap-1"
                  >
                    <span>Apply for NGO Courier Credential & Badging</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Courier Duty Switch & Performance Metrics */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Duty Status Toggle Button */}
              <button
                onClick={() => toggleVolunteerDutyStatus(currentUser.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition shadow-xs ${
                  isOnDuty
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-slate-800 hover:bg-slate-900 text-slate-200'
                }`}
                title={isOnDuty ? "Click to go off duty" : "Click to go on duty and receive automatic tasks"}
              >
                <Power className="w-4 h-4" />
                <span>{isOnDuty ? '🟢 On Duty (Auto-Assign Active)' : '⚪ Off Duty (Paused)'}</span>
              </button>

              <div className="px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Completed</span>
                <span className="text-base font-extrabold text-slate-900">{currentUser.totalMealsDelivered} Meals</span>
              </div>
              <div className="px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Reliability</span>
                <span className="text-base font-extrabold text-amber-600">{currentUser.reliabilityScore}%</span>
              </div>
            </div>
          </div>

          {/* Active Duty Auto-Dispatch Helper Info */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-2">
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                {isOnDuty 
                  ? 'Automated Dispatch Engine active: Missions from Providers, NGOs, and Shelters are automatically assigned based on proximity & vehicle payload capacity.'
                  : 'You are currently off duty. Toggle "On Duty" to resume automated mission assignments and queue routing.'}
              </span>
            </div>
            <div className="text-[11px] font-semibold text-slate-400 shrink-0">
              Live Station: <span className="text-slate-700">{currentUser.currentLocation?.cityArea || 'Ghaziabad Central'}</span>
            </div>
          </div>
        </div>

        {/* Chained Task Success Notification */}
        {lastDeliveredNotice && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{lastDeliveredNotice}</span>
            </div>
            <button 
              onClick={() => setLastDeliveredNotice(null)} 
              className="text-emerald-700 hover:text-emerald-900 font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ACTIVE MISSION DASHBOARD */}
        {myActiveTask ? (
          <div className="bg-white rounded-3xl border-2 border-amber-400 shadow-md p-6 sm:p-8 mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 px-4 py-1 rounded-bl-2xl text-xs font-black uppercase tracking-wider flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-slate-950 animate-ping"></span>
              Live Delivery Assignment
            </div>

            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-amber-800 text-xs font-bold uppercase tracking-wider mb-2">
                <Navigation className="w-4 h-4 text-amber-600" />
                <span>Mission In Progress • Task #{myActiveTask.id.slice(-6)}</span>
                {myActiveTask.isAutoDispatched && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-black lowercase flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-700" />
                    auto-assigned by proximity engine
                  </span>
                )}
                {myActiveTask.taskType && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                    {myActiveTask.taskType.replace(/_/g, ' ')}
                  </span>
                )}
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {myActiveTask.foodDescription}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Dispatched by <span className="font-bold text-slate-700">{myActiveTask.managingNgoName}</span>
                {(() => {
                  const dist = myActiveTask.estimatedDistanceKm || calculateDistanceKm(myActiveTask.pickupLocation, myActiveTask.dropoffLocation);
                  const eta = myActiveTask.estimatedDurationMinutes || Math.max(5, Math.round(dist * 3) + 5);
                  return (
                    <>
                      <> • Route Distance: <span className="font-bold text-slate-700">{dist} km</span></>
                      <> • Est. Transit: <span className="font-bold text-slate-700">~{eta} mins</span></>
                    </>
                  );
                })()}
              </p>

              {/* Waypoints Route Visualizer */}
              <div className="my-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                    A
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Pickup Waypoint ({myActiveTask.taskType === 'PROVIDER_TO_NGO' ? 'Food Provider / Hotel' : 'NGO Hub'})
                    </span>
                    <p className="text-xs font-bold text-slate-900">{myActiveTask.pickupLocation.address}</p>
                    <span className="text-[11px] text-slate-500">{myActiveTask.pickupLocation.cityArea}</span>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-xs shrink-0">
                    B
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Dropoff Waypoint (Shelter / Beneficiary)
                    </span>
                    <p className="text-xs font-bold text-slate-900">{myActiveTask.beneficiaryType}</p>
                    <span className="text-[11px] text-slate-500">{myActiveTask.dropoffLocation.address}</span>
                  </div>
                </div>
              </div>

              {/* Mission Actions */}
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setActiveQrModalTask(myActiveTask)}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition"
                >
                  <QrCode className="w-4 h-4 text-emerald-400" />
                  <span>Scan Hub Pickup QR</span>
                </button>

                <button
                  onClick={() => {
                    setActualCount(myActiveTask.quantity);
                    setShowDeliveryProofModal(myActiveTask);
                  }}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Delivery & Submit Proof</span>
                </button>
              </div>

            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 mb-8 text-center">
            <Bike className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <h3 className="text-base font-bold text-slate-800">No Mission In Transit</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              {isOnDuty 
                ? 'You are active on duty! The automated engine will assign the next incoming pickup task based on your location and capacity.' 
                : 'You are currently marked Off Duty. Toggle to "On Duty" above to start receiving missions.'}
            </p>
          </div>
        )}

        {/* OPEN DISTRIBUTION TASKS FEED */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Available Volunteer Distribution Tasks</h3>
              <p className="text-xs text-slate-500 font-medium">
                Claim local runs matching your transport mode and carrying capacity.
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 bg-slate-200/80 rounded-full text-slate-700">
              {openTasks.length} Open Runs
            </span>
          </div>

          {openTasks.length === 0 ? (
            <div className="p-10 bg-white rounded-3xl border border-dashed border-slate-200 text-center">
              <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">No unassigned tasks right now</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Switch to the NGO Hub persona to dispatch a new batch.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {openTasks.map((task) => {
                const distKm = currentUser.currentLocation ? calculateDistanceKm(currentUser.currentLocation, task.pickupLocation) : 2.0;
                return (
                  <div 
                    key={task.id}
                    className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between hover:border-amber-300 transition"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            {task.quantity} {task.unit.toLowerCase().replace('_', ' ')}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-500" />
                            {distKm} km away
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-medium">
                          Pickup: {task.pickupLocation.cityArea}
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 text-base">{task.foodDescription}</h4>
                      <p className="text-xs text-slate-600 font-medium mt-1">
                        <strong>To:</strong> {task.beneficiaryType} ({task.dropoffLocation.cityArea})
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Managing Hub: {task.managingNgoName} {task.taskType && `• ${task.taskType.replace(/_/g, ' ')}`}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
                      <span className="text-xs text-amber-700 font-bold">
                        Est. Volume: ~{Math.round(task.quantity * 0.4)} kg
                      </span>
                      <button
                        onClick={() => {
                          assignVolunteer(task.id, currentUser.id);
                          alert(`Assignment accepted! Mission loaded into your active dashboard.`);
                        }}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition"
                      >
                        Accept Assignment
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* COMPLETED DELIVERIES HISTORY */}
        {completedTasks.length > 0 && (
          <div className="mt-8 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Recent Completed Missions</h3>
            <div className="space-y-2">
              {completedTasks.map((t) => (
                <div 
                  key={t.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{t.foodDescription}</p>
                      <p className="text-[11px] text-slate-500">Delivered to {t.beneficiaryType}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                    Verified Proof Logged
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* QR Code Scanner for Pickup */}
      {activeQrModalTask && (
        <QRModal
          isOpen={!!activeQrModalTask}
          onClose={() => setActiveQrModalTask(null)}
          title={`Pickup Verification: ${activeQrModalTask.managingNgoName}`}
          type="SCAN"
          qrValue={activeQrModalTask.pickupQrCode}
          pinValue="847291"
          subtitle="Scan the Hub Dispatcher's QR token to verify physical custody of food packets."
          onConfirmSuccess={() => {
            setActiveQrModalTask(null);
            alert("Custody verified! Transit timer started.");
          }}
        />
      )}

      {/* Delivery Confirmation & Photo Proof Modal */}
      {showDeliveryProofModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center space-x-2 text-emerald-700 mb-2">
              <Camera className="w-5 h-5" />
              <h3 className="font-bold text-base text-slate-900">Submit Proof of Delivery</h3>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Destination: {showDeliveryProofModal.beneficiaryType}
            </p>

            <div className="my-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Actual Meals Distributed to Beneficiaries
                </label>
                <input
                  type="number"
                  value={actualCount}
                  onChange={(e) => setActualCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              {/* Simulated Geotagged Photo Preview */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Distribution Handshake Photo Proof (Simulated Geotag)
                </label>
                <div className="h-32 rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 p-2">
                  <Camera className="w-8 h-8 text-emerald-500 mb-1" />
                  <span className="text-[11px] font-bold text-slate-700">Photo Attached via GPS Viewfinder</span>
                  <span className="text-[10px] text-slate-400">Lat: 28.6510, Lng: 77.4290 (Vijay Nagar Geofence Validated)</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Field Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Received by shelter warden in good warm condition."
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              {/* P1 Real-Time Shelter Handoff Synchronization Notice */}
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-[11px] text-emerald-800 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Bidirectional Shelter Synchronization:</strong> Submitting verified delivery proof will automatically synchronize with the receiving shelter's incoming ledger to mark status as <em>RECEIVED</em>. If you are On Duty, the engine will instantly chain your next closest mission!
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowDeliveryProofModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  completeDeliveryTask(showDeliveryProofModal.id, actualCount, deliveryNotes);
                  setShowDeliveryProofModal(null);
                  setLastDeliveredNotice(`Mission completed! Verified delivery of ${actualCount} meals synchronized with ${showDeliveryProofModal.beneficiaryType}. Automated logistics engine has freed you for the next closest task in queue.`);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs"
              >
                Submit Verified Completion
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Apply for NGO Courier Credential */}
      {showAffiliationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200">
            <div className="flex items-center space-x-2 text-blue-700 mb-2">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="font-bold text-base text-slate-900">Apply for NGO Courier Badging</h3>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Affiliate with a verified redistribution NGO to unlock hot meal collection and large-capacity delivery runs.
            </p>

            <form onSubmit={(e) => {
              e.preventDefault();
              applyForNgoAffiliation(currentUser.id, applyNgoId, applyVehicleType, applyVehicleNumber, Number(applyCapacity), applyNotes);
              setShowAffiliationModal(false);
              alert("Application submitted! The NGO manager will review your transport details in their Credentialing Hub.");
            }} className="my-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Sponsoring NGO Hub</label>
                <select
                  value={applyNgoId}
                  onChange={(e) => setApplyNgoId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  {ngoList.map(ngo => (
                    <option key={ngo.id} value={ngo.id}>
                      {ngo.name} ({ngo.location.cityArea})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Vehicle Mode</label>
                  <select
                    value={applyVehicleType}
                    onChange={(e) => setApplyVehicleType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  >
                    <option value="SCOOTER">Two-Wheeler / Scooter</option>
                    <option value="BICYCLE">Bicycle</option>
                    <option value="CAR_VAN">Car / Delivery Van</option>
                    <option value="WALKING">On Foot / Hand-trolley</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Vehicle Reg Number</label>
                  <input
                    type="text"
                    placeholder="e.g. UP-14-BT-1102"
                    value={applyVehicleNumber}
                    onChange={(e) => setApplyVehicleNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Max Payload Capacity (kg)</label>
                <input
                  type="number"
                  min="5"
                  max="500"
                  value={applyCapacity}
                  onChange={(e) => setApplyCapacity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
                <span className="text-[10px] text-slate-400">~0.4 kg per meal box (e.g. 30 kg handles 75 meals).</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Driver Availability & Notes</label>
                <textarea
                  rows={2}
                  value={applyNotes}
                  onChange={(e) => setApplyNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAffiliationModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
