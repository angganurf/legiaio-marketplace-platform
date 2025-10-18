import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { user, bid, project, professionalProfile } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
    try {
        // Get the authenticated user
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const projectId = searchParams.get('projectId');
        const professionalId = searchParams.get('professionalId');
        const status = searchParams.get('status');

        // Build query
        let query = db
            .select({
                id: bid.id,
                amount: bid.amount,
                timeline: bid.timeline,
                message: bid.message,
                status: bid.status,
                terms: bid.terms,
                createdAt: bid.createdAt,
                updatedAt: bid.updatedAt,
                project: {
                    id: project.id,
                    title: project.title,
                    budget: project.budget,
                    deadline: project.deadline,
                    client: {
                        name: user.name,
                        image: user.image,
                    },
                },
                professional: {
                    id: user.id,
                    name: user.name,
                    image: user.image,
                    profile: {
                        title: professionalProfile.title,
                        rating: professionalProfile.rating,
                        completedProjects: professionalProfile.completedProjects,
                        location: professionalProfile.location,
                    },
                },
            })
            .from(bid)
            .leftJoin(project, eq(bid.projectId, project.id))
            .leftJoin(user, eq(bid.professionalId, user.id))
            .leftJoin(professionalProfile, eq(bid.professionalId, professionalProfile.userId))
            .orderBy(desc(bid.createdAt));

        // Apply filters
        const conditions = [];
        if (projectId) {
            conditions.push(eq(bid.projectId, projectId));
        }
        if (professionalId) {
            conditions.push(eq(bid.professionalId, professionalId));
        }
        if (status) {
            conditions.push(eq(bid.status, status));
        }

        if (conditions.length > 0) {
            query = query.where(and(...conditions));
        }

        const bids = await query;

        return NextResponse.json({
            bids,
        });

    } catch (error) {
        console.error('Get bids error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        // Get the authenticated user
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const userId = session.user.id;

        // Check if user is a professional
        if (session.user.role !== 'professional') {
            return NextResponse.json(
                { error: 'Only professionals can place bids' },
                { status: 403 }
            );
        }

        // Check if professional is verified
        if (session.user.kycStatus !== 'verified') {
            return NextResponse.json(
                { error: 'KYC verification required to place bids' },
                { status: 403 }
            );
        }

        const body = await request.json();

        const {
            projectId,
            amount,
            timeline,
            message,
            terms,
        } = body;

        // Validate required fields
        if (!projectId || !amount || !message) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Validate bid amount
        if (amount <= 0) {
            return NextResponse.json(
                { error: 'Bid amount must be greater than 0' },
                { status: 400 }
            );
        }

        // Check if project exists and is open
        const projectData = await db
            .select()
            .from(project)
            .where(eq(project.id, projectId))
            .limit(1);

        if (projectData.length === 0) {
            return NextResponse.json(
                { error: 'Project not found' },
                { status: 404 }
            );
        }

        if (projectData[0].status !== 'open') {
            return NextResponse.json(
                { error: 'Project is not open for bids' },
                { status: 400 }
            );
        }

        // Check if professional has already bid on this project
        const existingBid = await db
            .select()
            .from(bid)
            .where(and(
                eq(bid.projectId, projectId),
                eq(bid.professionalId, userId)
            ))
            .limit(1);

        if (existingBid.length > 0) {
            return NextResponse.json(
                { error: 'You have already placed a bid on this project' },
                { status: 400 }
            );
        }

        // Generate bid ID
        const bidId = `bid_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Create bid in database
        await db.insert(bid).values({
            id: bidId,
            projectId,
            professionalId: userId,
            amount,
            timeline: timeline || null,
            message,
            terms: terms || [],
            status: 'pending',
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        // TODO: Send notification to client
        // This would involve:
        // 1. Creating a notification record in the database
        // 2. Sending email/push notification to the client
        // 3. Updating project stats (bid count, etc.)

        return NextResponse.json({
            success: true,
            bidId,
            message: 'Bid placed successfully',
        });

    } catch (error) {
        console.error('Create bid error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PATCH endpoint for updating bid status (accept/reject/withdraw)
export async function PATCH(request: NextRequest) {
    try {
        // Get the authenticated user
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { bidId, status } = body;

        if (!bidId || !status) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Get bid details
        const bidData = await db
            .select({
                id: bid.id,
                status: bid.status,
                projectId: bid.projectId,
                professionalId: bid.professionalId,
                project: {
                    clientId: project.clientId,
                    status: project.status,
                },
            })
            .from(bid)
            .leftJoin(project, eq(bid.projectId, project.id))
            .where(eq(bid.id, bidId))
            .limit(1);

        if (bidData.length === 0) {
            return NextResponse.json(
                { error: 'Bid not found' },
                { status: 404 }
            );
        }

        const bid = bidData[0];

        // Validate status transition
        const validStatuses = ['pending', 'accepted', 'rejected', 'withdrawn'];
        if (!validStatuses.includes(status)) {
            return NextResponse.json(
                { error: 'Invalid status' },
                { status: 400 }
            );
        }

        // Check permissions
        if (status === 'accepted' || status === 'rejected') {
            // Only client can accept/reject bids
            if (session.user.id !== bid.project.clientId) {
                return NextResponse.json(
                    { error: 'Only the client can accept or reject bids' },
                    { status: 403 }
                );
            }

            // Check if project is still open
            if (bid.project.status !== 'open') {
                return NextResponse.json(
                    { error: 'Project is no longer open for bids' },
                    { status: 400 }
                );
            }

            if (bid.status !== 'pending') {
                return NextResponse.json(
                    { error: 'Bid is no longer pending' },
                    { status: 400 }
                );
            }
        } else if (status === 'withdrawn') {
            // Only professional can withdraw their own bids
            if (session.user.id !== bid.professionalId) {
                return NextResponse.json(
                    { error: 'Only the professional can withdraw their bid' },
                    { status: 403 }
                );
            }

            if (bid.status !== 'pending') {
                return NextResponse.json(
                    { error: 'Only pending bids can be withdrawn' },
                    { status: 400 }
                );
            }
        }

        // Update bid status
        await db
            .update(bid)
            .set({ 
                status,
                updatedAt: new Date(),
            })
            .where(eq(bid.id, bidId));

        // If bid is accepted, update project status and reject other bids
        if (status === 'accepted') {
            await db.transaction(async (tx) => {
                // Update project status
                await tx
                    .update(project)
                    .set({ 
                        status: 'in_progress',
                        updatedAt: new Date(),
                    })
                    .where(eq(project.id, bid.projectId));

                // Reject all other pending bids
                await tx
                    .update(bid)
                    .set({ 
                        status: 'rejected',
                        updatedAt: new Date(),
                    })
                    .where(and(
                        eq(bid.projectId, bid.projectId),
                        eq(bid.status, 'pending'),
                        bid.id.not.equals(bidId)
                    ));
            });

            // TODO: Create chat room for client and professional
            // TODO: Send notifications to all parties involved
        }

        return NextResponse.json({
            success: true,
            message: `Bid ${status} successfully`,
        });

    } catch (error) {
        console.error('Update bid error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}