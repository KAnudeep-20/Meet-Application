const calculateInterestScore = (
    user,
    candidate
) => {


    const userInterests =
        user.interests || [];


    const candidateInterests =
        candidate.interests || [];



    const common =
        userInterests.filter(
            item =>
                candidateInterests.includes(item)
        );



    if (!common.length)
        return 0;



    return (

        common.length /

        Math.max(
            userInterests.length,
            candidateInterests.length
        )

    ) * 100;


};





const calculateLocationScore = (
    user,
    candidate
) => {


    if (
        user.location?.city ===
        candidate.location?.city
    )

        return 100;



    if (
        user.location?.state ===
        candidate.location?.state
    )

        return 70;



    if (
        user.location?.country ===
        candidate.location?.country
    )

        return 40;



    return 0;


};





const calculateLifestyleScore =
    (
        user,
        candidate
    ) => {


        let score = 0;


        if (
            user.lifestyle?.smoking ===
            candidate.lifestyle?.smoking
        )
            score += 25;


        if (
            user.lifestyle?.drinking ===
            candidate.lifestyle?.drinking
        )
            score += 25;



        if (
            user.lifestyle?.diet ===
            candidate.lifestyle?.diet
        )
            score += 25;



        if (
            user.lifestyle?.exercise ===
            candidate.lifestyle?.exercise
        )
            score += 25;



        return score;


    };





const calculateAgeScore =
    (
        user,
        candidate
    ) => {


        const age1 =
            user.personalInfo?.age;


        const age2 =
            candidate.personalInfo?.age;



        if (!age1 || !age2)
            return 0;



        const diff =
            Math.abs(age1 - age2);



        if (diff <= 2)
            return 100;


        if (diff <= 5)
            return 70;


        if (diff <= 10)
            return 40;


        return 10;


    };





const calculateOccupationScore =
    (
        user,
        candidate
    ) => {


        if (

            user.occupation?.jobTitle &&

            user.occupation.jobTitle ===
            candidate.occupation?.jobTitle

        )

            return 100;



        return 50;


    };





export const calculateCompatibility =

    (user, candidate) => {


        const interest =
            calculateInterestScore(
                user,
                candidate
            );


        const location =
            calculateLocationScore(
                user,
                candidate
            );


        const lifestyle =
            calculateLifestyleScore(
                user,
                candidate
            );



        const age =
            calculateAgeScore(
                user,
                candidate
            );



        const occupation =
            calculateOccupationScore(
                user,
                candidate
            );




        return Math.round(

            interest * 0.4 +

            location * 0.2 +

            lifestyle * 0.2 +

            age * 0.1 +

            occupation * 0.1

        );


    };





export const getMatchedFields =
    (user, candidate) => {


        const matches = [];



        if (

            user.interests?.some(

                i =>

                    candidate.interests?.includes(i)

            )

        )

            matches.push("interests");




        if (

            user.location?.city ===
            candidate.location?.city

        )

            matches.push("location");



        if (

            user.lifestyle?.diet ===
            candidate.lifestyle?.diet

        )

            matches.push("lifestyle");



        if (

            user.occupation?.jobTitle ===
            candidate.occupation?.jobTitle

        )

            matches.push("occupation");



        return matches;


    };