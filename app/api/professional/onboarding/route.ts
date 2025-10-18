import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { user, professionalProfile } from '@/db/schema';
import { eq } from 'drizzle-orm';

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
        const body = await request.json();

        // Validate that user is a professional
        if (session.user.role !== 'professional') {
            return NextResponse.json(
                { error: 'Only professionals can access this endpoint' },
                { status: 403 }
            );
        }

        // Extract and validate form data
        const {
            companyName,
            title,
            description,
            location,
            phone,
            experience,
            services,
            portfolio,
            documents,
        } = body;

        // Validate required fields
        if (!companyName || !title || !description || !location || !phone || !services) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Start a transaction
        const result = await db.transaction(async (tx) => {
            // Update user profile with basic information
            await tx
                .update(user)
                .set({
                    phone,
                    location,
                    bio: description,
                    professionalData: {
                        companyName,
                        title,
                        experience,
                    },
                    kycStatus: 'pending', // Set KYC status to pending
                    updatedAt: new Date(),
                })
                .where(eq(user.id, userId));

            // Create professional profile
            const profileId = `profile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            await tx.insert(professionalProfile).values({
                id: profileId,
                userId,
                companyName,
                title,
                description,
                location,
                experience: experience || 0,
                services: services || [],
                portfolio: portfolio || [],
                isLegiaPro: false, // Default to false, will be updated based on criteria
                createdAt: new Date(),
                updatedAt: new Date(),
            });

            return profileId;
        });

        // TODO: Process uploaded documents
        // This would involve:
        // 1. Uploading files to storage (AWS S3, CloudFront, etc.)
        // 2. Storing file references in database
        // 3. Triggering KYC verification process
        // 4. Notifying admin team

        return NextResponse.json({
            success: true,
            profileId: result,
            message: 'Professional profile created successfully. KYC verification is now pending.',
        });

    } catch (error) {
        console.error('Professional onboarding error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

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

        const userId = session.user.id;

        // Get professional profile
        const profile = await db
            .select()
            .from(professionalProfile)
            .where(eq(professionalProfile.userId, userId))
            .limit(1);

        if (profile.length === 0) {
            return NextResponse.json(
                { error: 'Professional profile not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            profile: profile[0],
            kycStatus: session.user.kycStatus,
        });

    } catch (error) {
        console.error('Get professional profile error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}