import { PageHeader } from '@/components/PageHeader';

export default function OwnerGuidePage() {
  return (
    <>
      <PageHeader
        title="Owner Guide"
        description="Step-by-step instructions for setting up your building, maps, and visitor flows."
      />

      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-gray-900">
              Getting started
            </h2>
            <p className="mt-2 text-sm text-gray-700">
              This guide explains the recommended setup flow for owners: create
              buildings → add floors → add map POIs (rooms/objects/checkpoints)
              → generate visitor cards and configure permissions.
            </p>
          </div>

          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700">
              Setup instructions (accordion)
            </div>

            <div className="divide-y divide-gray-200">
              <details className="group">
                <summary className="cursor-pointer list-none px-4 py-4 text-sm font-medium text-gray-900 hover:bg-gray-50">
                  1) Building setup
                </summary>
                <div className="px-4 pb-4 text-sm text-gray-700">
                  <ol className="list-decimal space-y-2 pl-5">
                    <li>
                      Go to <span className="font-medium">Buildings</span> and
                      create your first building with a clear name and address.
                    </li>
                    <li>
                      Use one building per physical site. If you have multiple
                      sites, create multiple buildings.
                    </li>
                    <li>
                      After creating a building, open its{' '}
                      <span className="font-medium">Floors</span> page to add
                      floor entries.
                    </li>
                  </ol>
                  <p className="mt-3 text-xs text-gray-500">
                    Tip: Keep naming consistent (e.g., “HQ”, “Warehouse A”).
                  </p>
                </div>
              </details>

              <details className="group">
                <summary className="cursor-pointer list-none px-4 py-4 text-sm font-medium text-gray-900 hover:bg-gray-50">
                  2) Maps and POIs (rooms, objects, checkpoints)
                </summary>
                <div className="px-4 pb-4 text-sm text-gray-700">
                  <p>
                    A “map” is represented by POIs (points of interest) placed
                    on a 2D canvas:
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    <li>
                      <span className="font-medium">ROOM</span>: larger areas
                      like offices, meeting rooms, lobby.
                    </li>
                    <li>
                      <span className="font-medium">OBJECT</span>: smaller
                      items like desks, printers, elevators.
                    </li>
                    <li>
                      <span className="font-medium">CHECKPOINT</span>: QR-based
                      points used to confirm location during a visit.
                    </li>
                  </ul>
                  <ol className="mt-3 list-decimal space-y-2 pl-5">
                    <li>
                      Go to <span className="font-medium">Blueprints</span>.
                    </li>
                    <li>
                      Select a building and floor, then open the{' '}
                      <span className="font-medium">Editor</span>.
                    </li>
                    <li>
                      Create POIs with name + position. Drag elements to adjust
                      placement.
                    </li>
                    <li>
                      Mark important elements as{' '}
                      <span className="font-medium">Landmark</span> to make them
                      easier to recognize.
                    </li>
                  </ol>
                  <p className="mt-3 text-xs text-gray-500">
                    Tip: Use checkpoints at entrances, elevators, stairwells,
                    and key turns in corridors.
                  </p>
                </div>
              </details>

              <details className="group">
                <summary className="cursor-pointer list-none px-4 py-4 text-sm font-medium text-gray-900 hover:bg-gray-50">
                  3) Visitor cards (QR) and expiry
                </summary>
                <div className="px-4 pb-4 text-sm text-gray-700">
                  <p>
                    Visitor cards are QR payloads that represent a visitor’s
                    access for a specific purpose and destination.
                  </p>
                  <ol className="mt-3 list-decimal space-y-2 pl-5">
                    <li>
                      Go to <span className="font-medium">Visitor Cards</span>.
                    </li>
                    <li>
                      Choose the building, then select the destination POI.
                    </li>
                    <li>
                      Set an optional expiry time for temporary access.
                    </li>
                    <li>
                      After creation, copy/share the QR payload or display the
                      QR code for scanning.
                    </li>
                  </ol>
                  <p className="mt-3 text-xs text-gray-500">
                    Tip: Use short expiry windows for guests and contractors.
                  </p>
                </div>
              </details>

              <details className="group">
                <summary className="cursor-pointer list-none px-4 py-4 text-sm font-medium text-gray-900 hover:bg-gray-50">
                  4) Visitor permissions (configuration)
                </summary>
                <div className="px-4 pb-4 text-sm text-gray-700">
                  <p>
                    Permissions control what a visitor can do during a session.
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    <li>
                      <span className="font-medium">Allow location change</span>
                      : visitor can update their current location.
                    </li>
                    <li>
                      <span className="font-medium">Allow help request</span>:
                      visitor can request assistance.
                    </li>
                    <li>
                      <span className="font-medium">Allow re-navigation</span>:
                      visitor can restart navigation steps.
                    </li>
                    <li>
                      <span className="font-medium">Allow feedback</span>:
                      visitor can submit feedback after a visit.
                    </li>
                  </ul>
                  <p className="mt-3 text-sm text-gray-700">
                    Recommended default: enable help requests; restrict location
                    change unless needed.
                  </p>
                </div>
              </details>

              <details className="group">
                <summary className="cursor-pointer list-none px-4 py-4 text-sm font-medium text-gray-900 hover:bg-gray-50">
                  5) Troubleshooting checklist
                </summary>
                <div className="px-4 pb-4 text-sm text-gray-700">
                  <ul className="list-disc space-y-1 pl-5">
                    <li>
                      Can’t create floors? Ensure the building exists and you
                      have OWNER access.
                    </li>
                    <li>
                      Destination POI list is empty? Add POIs in the blueprint
                      editor for that floor.
                    </li>
                    <li>
                      Visit history is empty? Confirm visits have been started
                      and the backend has sessions recorded.
                    </li>
                    <li>
                      Token expired? Log in again; the app will redirect you to
                      login automatically.
                    </li>
                  </ul>
                </div>
              </details>
            </div>
          </div>

          <p className="text-xs text-gray-500">
            This page is static and does not require any backend calls.
          </p>
        </div>
      </div>
    </>
  );
}

